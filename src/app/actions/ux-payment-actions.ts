"use server"

import { z } from "zod"
import { currentUser } from "@clerk/nextjs/server"
import { revalidatePath } from "next/cache"
import { getUxCompanyById } from "@/db/queries/ux-companies"
import {
  UX_PAYMENT_EVENT_TYPE,
  UX_PAYMENT_STATUS,
  createUxPayment,
  createUxPaymentEvent,
  getPaidPaymentByUserCompanyAndReportType,
  getUxPaymentByIdAndUserId,
  markUxPaymentAborted,
  updateUxPaymentPayAppRequest,
} from "@/db/queries/ux-payments"
import {
  getFeedbackBaseUrl,
  getRequestBaseUrl,
  isFeedbackEndpointReachable,
  isLocalAppUrl,
} from "@/lib/app-url"
import { getClerkDisplayName, getClerkPhoneNumber } from "@/lib/clerk-user-profile"
import {
  isPayAppConfigured,
  normalizeKoreanPhone,
  requestPayAppPayment,
} from "@/lib/payapp"
import {
  abortOpenPaymentsForUserCompany,
  abortStaleRequestedPayments,
  abortUxPaymentRequest,
} from "@/lib/ux-payment-lifecycle"

const StartPaymentSchema = z.object({
  companyId: z.coerce.number().int().positive(),
  reportType: z.enum(["detail", "improvement"]),
  recvPhone: z.string().optional(),
})

const PaymentIdSchema = z.object({
  paymentId: z.coerce.number().int().positive(),
})

const AbortPaymentSchema = z.object({
  paymentId: z.coerce.number().int().positive(),
  failReason: z.string().min(1).max(300),
})

export interface StartUxPaymentResult {
  success: boolean
  message: string
  paymentId?: number
  payUrl?: string
  alreadyPaid?: boolean
  defaultPhone?: string
}

export interface UxPaymentStatusResult {
  success: boolean
  message: string
  status?: string
  failReason?: string | null
}

function isHomepageCompany(company: {
  showOnHomepage: boolean
  uxSummaryFileUrl: string | null
  uxDetailFileUrl: string | null
}): boolean {
  return Boolean(
    company.showOnHomepage &&
      company.uxSummaryFileUrl &&
      company.uxDetailFileUrl
  )
}

export async function getUxPaymentCheckoutDefaultsAction(): Promise<{
  success: boolean
  message: string
  defaultPhone: string
  userName: string
}> {
  const user = await currentUser()
  if (!user?.id) {
    return {
      success: false,
      message: "유료 보고서를 다운로드하려면 로그인이 필요합니다.",
      defaultPhone: "",
      userName: "",
    }
  }

  return {
    success: true,
    message: "",
    defaultPhone: getClerkPhoneNumber(user),
    userName: getClerkDisplayName(user),
  }
}

export async function startUxPaymentAction(input: {
  companyId: number
  reportType: "detail" | "improvement"
  recvPhone?: string
}): Promise<StartUxPaymentResult> {
  try {
    const parsed = StartPaymentSchema.parse(input)
    const user = await currentUser()
    if (!user?.id) {
      return { success: false, message: "유료 보고서를 다운로드하려면 로그인이 필요합니다." }
    }

    if (!isPayAppConfigured()) {
      return {
        success: false,
        message: "페이앱 연동 정보가 설정되지 않았습니다. 관리자에게 문의해 주세요.",
      }
    }

    const recvPhone =
      normalizeKoreanPhone(parsed.recvPhone ?? "") ||
      getClerkPhoneNumber(user) ||
      "01000000000"

    const company = await getUxCompanyById(parsed.companyId)
    if (!company || !isHomepageCompany(company)) {
      return { success: false, message: "결제할 수 없는 보고서입니다." }
    }

    const amount =
      parsed.reportType === "improvement"
        ? company.improvementDownloadPrice
        : company.downloadPrice

    if (amount <= 0) {
      return { success: false, message: "결제가 필요하지 않은 보고서입니다." }
    }

    if (amount < 1000) {
      return {
        success: false,
        message: "페이앱 결제 요청 최소 금액은 1,000원입니다.",
      }
    }

    const paid = await getPaidPaymentByUserCompanyAndReportType(
      user.id,
      company.id,
      parsed.reportType
    )
    if (paid) {
      return {
        success: true,
        message: "이미 결제가 완료된 보고서입니다.",
        alreadyPaid: true,
      }
    }

    await abortStaleRequestedPayments()
    await abortOpenPaymentsForUserCompany({
      clerkUserId: user.id,
      companyId: company.id,
      failReason: "새 결제 요청을 시작하기 위해 이전 결제 요청을 정리했습니다.",
    })

    const userName = getClerkDisplayName(user)
    const payment = await createUxPayment({
      clerkUserId: user.id,
      userName,
      companyId: company.id,
      amount,
      status: UX_PAYMENT_STATUS.requested,
      reportType: parsed.reportType,
      recvPhone,
    })

    if (!payment) {
      return { success: false, message: "결제 요청을 저장하지 못했습니다." }
    }

    await createUxPaymentEvent({
      paymentId: payment.id,
      clerkUserId: user.id,
      userName,
      eventType: UX_PAYMENT_EVENT_TYPE.requested,
      amount,
    })

    const feedbackBaseUrl = await getFeedbackBaseUrl()
    const returnBaseUrl = await getRequestBaseUrl()
    if (isLocalAppUrl(feedbackBaseUrl)) {
      await abortUxPaymentRequest({
        paymentId: payment.id,
        clerkUserId: user.id,
        failReason:
          "로컬 주소에서는 페이앱 결제 완료 통보를 받을 수 없습니다. 공개 URL을 설정해 주세요.",
      })
      return {
        success: false,
        message:
          "페이앱 결제 완료 통보를 받으려면 PAYAPP_FEEDBACK_BASE_URL에 공개 HTTPS 주소를 설정해야 합니다.",
      }
    }

    const feedbackReachable = await isFeedbackEndpointReachable(feedbackBaseUrl)
    if (!feedbackReachable) {
      await abortUxPaymentRequest({
        paymentId: payment.id,
        clerkUserId: user.id,
        failReason:
          "페이앱 결제 완료 통보 URL에 연결할 수 없습니다.",
      })
      return {
        success: false,
        message:
          "페이앱 결제 완료 통보를 수신할 수 없습니다. PAYAPP_FEEDBACK_BASE_URL이 현재 실행 중인 결제 수신 API를 가리키는지 확인해 주세요.",
      }
    }

    const goodname =
      parsed.reportType === "improvement"
        ? `${company.name} UX 개선 제안 보고서`
        : `${company.name} UX 상세 보고서`

    const payAppResult = await requestPayAppPayment({
      goodname,
      price: amount,
      recvphone: recvPhone,
      feedbackurl: `${feedbackBaseUrl}/api/payapp/feedback`,
      returnurl: `${returnBaseUrl}/payapp/return`,
      var1: String(payment.id),
      var2: user.id,
      buyerid: user.id,
    })

    if (payAppResult.state !== "1" || !payAppResult.mulNo || !payAppResult.payUrl) {
      const failReason =
        payAppResult.errorMessage || "페이앱 결제 요청에 실패했습니다."
      await markUxPaymentAborted({
        id: payment.id,
        failReason,
      })
      await createUxPaymentEvent({
        paymentId: payment.id,
        clerkUserId: user.id,
        userName,
        eventType: UX_PAYMENT_EVENT_TYPE.aborted,
        amount,
        failReason,
      })
      return { success: false, message: failReason }
    }

    await updateUxPaymentPayAppRequest({
      id: payment.id,
      payappMulNo: payAppResult.mulNo,
      payappPayUrl: payAppResult.payUrl,
      payState: 1,
    })

    return {
      success: true,
      message: "결제창을 엽니다.",
      paymentId: payment.id,
      payUrl: payAppResult.payUrl,
    }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "결제 요청에 실패했습니다."
    return { success: false, message }
  }
}

export async function getUxPaymentStatusAction(
  paymentId: number
): Promise<UxPaymentStatusResult> {
  try {
    const parsed = PaymentIdSchema.parse({ paymentId })
    const user = await currentUser()
    if (!user?.id) {
      return { success: false, message: "로그인이 필요합니다." }
    }

    const payment = await getUxPaymentByIdAndUserId(parsed.paymentId, user.id)
    if (!payment) {
      return { success: false, message: "결제 요청을 찾을 수 없습니다." }
    }

    return {
      success: true,
      message: "",
      status: payment.status,
      failReason: payment.failReason,
    }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "결제 상태를 확인하지 못했습니다."
    return { success: false, message }
  }
}

export async function abortUxPaymentAction(input: {
  paymentId: number
  failReason: string
}): Promise<UxPaymentStatusResult> {
  try {
    const parsed = AbortPaymentSchema.parse(input)
    const user = await currentUser()
    if (!user?.id) {
      return { success: false, message: "로그인이 필요합니다." }
    }

    const result = await abortUxPaymentRequest({
      paymentId: parsed.paymentId,
      clerkUserId: user.id,
      failReason: parsed.failReason,
    })

    if (result.status === "paid") {
      revalidatePath("/")
      revalidatePath("/dashboard")
      revalidatePath("/admin")
      return {
        success: true,
        message: "결제가 완료되었습니다.",
        status: UX_PAYMENT_STATUS.paid,
        failReason: null,
      }
    }

    revalidatePath("/admin")
    if (result.status === "requested") {
      return {
        success: false,
        message: result.failReason ?? "페이앱 결제 상태를 다시 확인하고 있습니다.",
        status: UX_PAYMENT_STATUS.requested,
        failReason: result.failReason,
      }
    }

    return {
      success: result.status === "aborted",
      message:
        result.status === "aborted"
          ? "결제가 중단되었습니다."
          : result.failReason ?? "결제 요청을 정리하지 못했습니다.",
      status:
        result.status === "aborted"
          ? UX_PAYMENT_STATUS.aborted
          : undefined,
      failReason: result.failReason,
    }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "결제 중단에 실패했습니다."
    return { success: false, message }
  }
}
