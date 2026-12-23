import { db } from "@/db"
import { uxEvaluationRequests } from "@/db/schema"
import { count, desc, eq } from "drizzle-orm"

export interface UxEvaluationRequestData {
  clerkUserId: string
  requesterName: string
  requesterPhone: string
  requesterEmail: string
  siteUrl: string
  signupUrl: string
  loginId: string
  loginPassword: string
  requestNotes?: string
  status?: string
}

export async function createUxEvaluationRequest(data: UxEvaluationRequestData) {
  const [created] = await db
    .insert(uxEvaluationRequests)
    .values({
      clerkUserId: data.clerkUserId,
      requesterName: data.requesterName,
      requesterPhone: data.requesterPhone,
      requesterEmail: data.requesterEmail,
      siteUrl: data.siteUrl,
      signupUrl: data.signupUrl,
      loginId: data.loginId,
      loginPassword: data.loginPassword,
      requestNotes: data.requestNotes,
      status: data.status ?? "pending_payment",
    })
    .returning()

  return created
}

export async function getUxEvaluationRequestsByUserId(userId: string) {
  return await db
    .select()
    .from(uxEvaluationRequests)
    .where(eq(uxEvaluationRequests.clerkUserId, userId))
    .orderBy(desc(uxEvaluationRequests.createdAt))
}

export async function getAllUxEvaluationRequests() {
  return await db
    .select()
    .from(uxEvaluationRequests)
    .orderBy(desc(uxEvaluationRequests.createdAt))
}

export async function getUxEvaluationRequestCount(): Promise<number> {
  const rows = await db
    .select({ value: count() })
    .from(uxEvaluationRequests)

  return rows[0]?.value ?? 0
}
