import {
  cancelPayAppPaymentRequest,
  isPayAppConfigured,
} from "@/lib/payapp"
import {
  UX_PAYMENT_EVENT_TYPE,
  UX_PAYMENT_STATUS,
  createUxPaymentEvent,
  getRequestedPaymentsByUserAndCompany,
  getStaleRequestedPayments,
  getUxPaymentById,
  hasPaymentEvent,
  markUxPaymentAborted,
  markUxPaymentPaid,
} from "@/db/queries/ux-payments"
import type { UxPayment } from "@/types/database"

export const UX_PAYMENT_STALE_MS = 15 * 60 * 1000

export interface AbortUxPaymentResult {
  status: "paid" | "aborted" | "missing" | "requested"
  failReason: string | null
}

async function recordPaymentEventOnce(params: {
  payment: UxPayment
  eventType: typeof UX_PAYMENT_EVENT_TYPE.aborted | typeof UX_PAYMENT_EVENT_TYPE.succeeded
  failReason?: string | null
}): Promise<void> {
  const exists = await hasPaymentEvent({
    paymentId: params.payment.id,
    eventType: params.eventType,
  })
  if (exists) {
    return
  }

  await createUxPaymentEvent({
    paymentId: params.payment.id,
    clerkUserId: params.payment.clerkUserId,
    userName: params.payment.userName,
    eventType: params.eventType,
    amount: params.payment.amount,
    failReason: params.failReason ?? null,
  })
}

export async function completeUxPaymentFromFeedback(params: {
  payment: UxPayment
  payState: number
  mulNo: string
}): Promise<UxPayment> {
  if (params.payment.status === UX_PAYMENT_STATUS.paid) {
    return params.payment
  }

  const updated = await markUxPaymentPaid({
    id: params.payment.id,
    payState: params.payState,
    payappMulNo: params.mulNo || params.payment.payappMulNo,
  })

  const current = updated ?? (await getUxPaymentById(params.payment.id))
  if (!current) {
    return params.payment
  }

  if (current.status === UX_PAYMENT_STATUS.paid) {
    await recordPaymentEventOnce({
      payment: current,
      eventType: UX_PAYMENT_EVENT_TYPE.succeeded,
    })
  }

  return current
}

export async function abortUxPaymentRequest(params: {
  paymentId: number
  clerkUserId?: string
  failReason: string
  payState?: number | null
}): Promise<AbortUxPaymentResult> {
  const payment = await getUxPaymentById(params.paymentId)
  if (!payment) {
    return { status: "missing", failReason: "결제 요청을 찾을 수 없습니다." }
  }

  if (params.clerkUserId && payment.clerkUserId !== params.clerkUserId) {
    return { status: "missing", failReason: "결제 요청을 찾을 수 없습니다." }
  }

  if (payment.status === UX_PAYMENT_STATUS.paid) {
    return { status: "paid", failReason: null }
  }

  if (payment.status === UX_PAYMENT_STATUS.aborted) {
    return { status: "aborted", failReason: payment.failReason }
  }

  const alreadyCancelledOnPayApp = params.payState === 8 || params.payState === 32
  if (payment.payappMulNo && isPayAppConfigured() && !alreadyCancelledOnPayApp) {
    const cancelResult = await cancelPayAppPaymentRequest({
      mulNo: payment.payappMulNo,
      cancelmemo: params.failReason,
    })

    const latest = await getUxPaymentById(payment.id)
    if (latest?.status === UX_PAYMENT_STATUS.paid) {
      return { status: "paid", failReason: null }
    }

    if (cancelResult.state !== "1") {
      const paidAfterCancel = await getUxPaymentById(payment.id)
      if (paidAfterCancel?.status === UX_PAYMENT_STATUS.paid) {
        return { status: "paid", failReason: null }
      }

      const cancelMessage = cancelResult.errorMessage
      const alreadyCancelled = cancelMessage.includes("취소")
      const maybeAlreadyPaid =
        cancelResult.errno === "80010" || cancelResult.errno === "80020"

      if (maybeAlreadyPaid) {
        return {
          status: "requested",
          failReason: "페이앱 결제 상태를 다시 확인하고 있습니다.",
        }
      }

      if (!alreadyCancelled) {
        return {
          status: "requested",
          failReason: `${params.failReason} 페이앱 결제 요청 삭제는 잠시 후 다시 시도합니다.`,
        }
      }
    }
  }

  const aborted = await markUxPaymentAborted({
    id: payment.id,
    failReason: params.failReason,
    payState: params.payState ?? payment.payState,
  })

  const current = aborted ?? (await getUxPaymentById(payment.id))
  if (!current) {
    return { status: "missing", failReason: "결제 요청을 찾을 수 없습니다." }
  }

  if (current.status === UX_PAYMENT_STATUS.paid) {
    return { status: "paid", failReason: null }
  }

  if (current.status === UX_PAYMENT_STATUS.aborted) {
    await recordPaymentEventOnce({
      payment: current,
      eventType: UX_PAYMENT_EVENT_TYPE.aborted,
      failReason: current.failReason,
    })
    return { status: "aborted", failReason: current.failReason }
  }

  return { status: "aborted", failReason: params.failReason }
}

export async function abortOpenPaymentsForUserCompany(params: {
  clerkUserId: string
  companyId: number
  failReason: string
}): Promise<void> {
  const openPayments = await getRequestedPaymentsByUserAndCompany(
    params.clerkUserId,
    params.companyId
  )

  for (const payment of openPayments) {
    await abortUxPaymentRequest({
      paymentId: payment.id,
      clerkUserId: params.clerkUserId,
      failReason: params.failReason,
    })
  }
}

export async function abortStaleRequestedPayments(): Promise<void> {
  const staleBefore = new Date(Date.now() - UX_PAYMENT_STALE_MS)
  const stalePayments = await getStaleRequestedPayments(staleBefore)

  for (const payment of stalePayments) {
    await abortUxPaymentRequest({
      paymentId: payment.id,
      failReason: "결제 제한 시간이 지나 페이앱 결제 요청을 정리했습니다.",
    })
  }
}
