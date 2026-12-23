import { NextResponse } from "next/server"
import {
  UX_PAYMENT_STATUS,
  getUxPaymentById,
  getUxPaymentByMulNo,
  updateUxPaymentPayAppRequest,
} from "@/db/queries/ux-payments"
import { verifyPayAppFeedback } from "@/lib/payapp"
import {
  abortUxPaymentRequest,
  completeUxPaymentFromFeedback,
} from "@/lib/ux-payment-lifecycle"

export const runtime = "nodejs"

export async function GET(): Promise<NextResponse> {
  return new NextResponse("OK", {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}

function successResponse(): NextResponse {
  return new NextResponse("SUCCESS", {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}

function failResponse(): NextResponse {
  return new NextResponse("FAIL", {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}

async function readPayAppPayload(
  request: Request
): Promise<Record<string, string>> {
  const contentType = request.headers.get("content-type") ?? ""
  const payload: Record<string, string> = {}

  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData()
    form.forEach((value, key) => {
      if (typeof value === "string") {
        payload[key] = value.trim()
      }
    })
    return payload
  }

  const text = await request.text()
  const params = new URLSearchParams(text)
  params.forEach((value, key) => {
    payload[key] = value.trim()
  })
  return payload
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const payload = await readPayAppPayload(request)
    const userid = payload.userid ?? ""
    const linkkey = payload.linkkey ?? ""
    const linkval = payload.linkval ?? ""
    const responsedate = payload.responsedate ?? ""
    const hash = payload.hash ?? ""
    const price = payload.price ?? ""
    const payState = payload.pay_state ?? ""
    const mulNo = payload.mul_no ?? ""
    const var1 = payload.var1 ?? ""
    const payurl = payload.payurl ?? ""

    const verified = verifyPayAppFeedback({
      userid,
      linkkey,
      linkval,
      responsedate,
      hash,
      payState,
    })
    if (!verified) {
      console.error("페이앱 결제 통보 검증에 실패했습니다.", {
        payState,
        mulNo,
        var1,
      })
      return failResponse()
    }

    const paymentId = Number(var1)
    const payment =
      (Number.isInteger(paymentId) && paymentId > 0
        ? await getUxPaymentById(paymentId)
        : null) ?? (mulNo ? await getUxPaymentByMulNo(mulNo) : null)

    if (!payment) {
      console.error("페이앱 결제 통보에 해당하는 결제 요청을 찾지 못했습니다.", {
        payState,
        mulNo,
        var1,
      })
      return failResponse()
    }

    if (price && Number(price) !== payment.amount) {
      return failResponse()
    }

    if (mulNo && (!payment.payappMulNo || !payment.payappPayUrl)) {
      await updateUxPaymentPayAppRequest({
        id: payment.id,
        payappMulNo: mulNo,
        payappPayUrl: payurl || payment.payappPayUrl || "",
        payState: Number(payState) || payment.payState,
      })
    }

    if (payState === "4") {
      await completeUxPaymentFromFeedback({
        payment,
        payState: 4,
        mulNo,
      })
      console.info("페이앱 결제 완료 통보를 처리했습니다.", {
        paymentId: payment.id,
        mulNo,
      })
      return successResponse()
    }

    if (payState === "8" || payState === "32") {
      if (payment.status === UX_PAYMENT_STATUS.requested) {
        await abortUxPaymentRequest({
          paymentId: payment.id,
          failReason: "페이앱에서 결제 요청이 취소되었습니다.",
          payState: Number(payState),
        })
      }
      return successResponse()
    }

    return successResponse()
  } catch (error) {
    console.error("페이앱 결제 통보 처리 오류:", error)
    return failResponse()
  }
}
