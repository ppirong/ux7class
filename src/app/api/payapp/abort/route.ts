import { NextResponse } from "next/server"
import { z } from "zod"
import { auth } from "@clerk/nextjs/server"
import { abortUxPaymentRequest } from "@/lib/ux-payment-lifecycle"

export const runtime = "nodejs"

const AbortBeaconSchema = z.object({
  paymentId: z.coerce.number().int().positive(),
  failReason: z.string().min(1).max(300),
})

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ success: false }, { status: 401 })
    }

    const body: unknown = await request.json()
    const parsed = AbortBeaconSchema.parse(body)
    const result = await abortUxPaymentRequest({
      paymentId: parsed.paymentId,
      clerkUserId: userId,
      failReason: parsed.failReason,
    })

    return NextResponse.json({
      success:
        result.status === "aborted" ||
        result.status === "paid" ||
        result.status === "requested",
      status: result.status,
    })
  } catch (error) {
    console.error("페이앱 결제 중단 정리 오류:", error)
    return NextResponse.json({ success: false }, { status: 400 })
  }
}
