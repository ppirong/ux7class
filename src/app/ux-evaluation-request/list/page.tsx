import { redirect } from "next/navigation"
import { requireMember } from "@/lib/member-auth"

export const dynamic = "force-dynamic"

export default async function UxEvaluationRequestListPage() {
  await requireMember()
  redirect("/dashboard?tab=requests")
}
