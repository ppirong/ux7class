"use server"

import { z } from "zod"
import { revalidateTag } from "next/cache"
import { currentUser } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { createUxEvaluationRequest } from "@/db/queries/ux-evaluation-requests"
import { HOMEPAGE_PUBLIC_CACHE_TAG } from "@/lib/homepage-cache"
import {
  UxEvaluationRequestSchema,
  type UxEvaluationRequestFormData,
} from "@/lib/ux-evaluation-request-schema"

export async function createUxEvaluationRequestAction(
  data: UxEvaluationRequestFormData
) {
  const user = await currentUser()
  const userId = user?.id ?? null
  const userEmail = user?.primaryEmailAddress?.emailAddress ?? ""

  if (!userId) {
    throw new Error("로그인이 필요합니다.")
  }

  if (!userEmail) {
    throw new Error("회원가입 이메일 주소를 확인할 수 없습니다.")
  }

  const validatedData = UxEvaluationRequestSchema.parse({
    ...data,
    requesterEmail: userEmail,
  })

  try {
    await createUxEvaluationRequest({
      clerkUserId: userId,
      requesterName: validatedData.requesterName,
      requesterPhone: validatedData.requesterPhone,
      requesterEmail: userEmail,
      siteUrl: validatedData.siteUrl,
      signupUrl: validatedData.signupUrl,
      loginId: validatedData.loginId,
      loginPassword: validatedData.loginPassword,
      requestNotes:
        validatedData.requestNotes && validatedData.requestNotes.trim() !== ""
          ? validatedData.requestNotes
          : undefined,
      status: "pending_payment",
    })
    revalidateTag(HOMEPAGE_PUBLIC_CACHE_TAG)
  } catch (error) {
    console.error("UX 평가 요청 생성 실패:", error)

    if (error instanceof z.ZodError) {
      throw new Error("입력 정보를 확인해주세요.")
    }

    throw new Error("UX 평가 요청 중 오류가 발생했습니다. 다시 시도해주세요.")
  }

  redirect("/dashboard?tab=requests")
}
