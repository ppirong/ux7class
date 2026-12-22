import { Suspense } from "react"
import { currentUser } from "@clerk/nextjs/server"
import { requireMember } from "@/lib/member-auth"
import UxEvaluationRequestForm from "@/components/UxEvaluationRequestForm"
import BreadcrumbWrapper from "@/components/BreadcrumbWrapper"
import UxReportDetailScrollTop from "@/components/ux/UxReportDetailScrollTop"
import { defaultBreadcrumbItems } from "@/lib/breadcrumb-items"

export const metadata = {
  title: "UX 평가 요청 - UX 7 Class",
  description:
    "사이트 UX 수준이 7 Class 중에서 어느 단계에 해당하는지 평가를 요청하세요.",
}

export default async function UxEvaluationRequestCreatePage() {
  await requireMember()
  const user = await currentUser()
  const userEmail = user?.primaryEmailAddress?.emailAddress || ""

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] flex items-center justify-center">
          <div className="text-white text-lg">페이지를 불러오는 중...</div>
        </div>
      }
    >
      <BreadcrumbWrapper
        pageName="ux-evaluation-request-create"
        breadcrumbItem={defaultBreadcrumbItems.uxEvaluationRequestCreate()}
      >
        <UxReportDetailScrollTop />
        <UxEvaluationRequestForm userEmail={userEmail} />
      </BreadcrumbWrapper>
    </Suspense>
  )
}
