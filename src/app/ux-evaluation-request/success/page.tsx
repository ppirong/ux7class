import { Suspense } from "react"
import { CheckCircle, Home } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import BreadcrumbWrapper from "@/components/BreadcrumbWrapper"
import { defaultBreadcrumbItems } from "@/lib/breadcrumb-items"
import { requireMember } from "@/lib/member-auth"
import Link from "next/link"

export const metadata = {
  title: "UX 평가 요청 접수 - UX 7 Class",
  description: "UX 평가 요청 정보가 접수되었습니다.",
}

export default async function UxEvaluationRequestSuccessPage() {
  await requireMember()

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] flex items-center justify-center">
          <div className="text-white text-lg">페이지를 불러오는 중...</div>
        </div>
      }
    >
      <BreadcrumbWrapper
        pageName="ux-evaluation-request-success"
        breadcrumbItem={defaultBreadcrumbItems.uxEvaluationRequestSuccess()}
      >
        <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] py-8 px-6">
          <div className="max-w-2xl mx-auto">
            <Card className="bg-gray-900/50 border-gray-700/50 backdrop-blur-sm">
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle className="w-8 h-8 text-green-400" />
                </div>
                <CardTitle className="text-3xl font-bold text-white mb-2">
                  UX 평가 요청 정보가 저장되었습니다
                </CardTitle>
                <p className="text-gray-400">
                  결제 모듈은 이후 연결됩니다. 결제가 완료되면 UX 평가 요청이 접수됩니다.
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col sm:flex-row gap-4 pt-2">
                  <Link href="/" className="flex-1">
                    <Button
                      variant="outline"
                      className="w-full border-gray-600 text-gray-300 hover:bg-gray-800"
                    >
                      <Home className="w-4 h-4 mr-2" />
                      홈으로 돌아가기
                    </Button>
                  </Link>
                  <Link href="/ux-evaluation-request/create" className="flex-1">
                    <Button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                      새 UX 평가 요청
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </BreadcrumbWrapper>
    </Suspense>
  )
}
