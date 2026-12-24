import Link from "next/link"
import { requireAdmin } from "@/lib/admin-auth"
import { loadAdminCategories } from "@/lib/admin-page-data"
import UxEvaluationStoryForm from "@/components/admin/UxEvaluationStoryForm"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export const dynamic = "force-dynamic"

export default async function AdminCreateUxEvaluationStoryPage() {
  await requireAdmin()
  const categories = await loadAdminCategories()

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e]">
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
        <div>
          <Link href="/admin?tab=stories" className="text-sm text-blue-400 hover:underline">
            UX 평가 스토리 목록으로 돌아가기
          </Link>
          <h1 className="mt-2 text-3xl font-bold text-white">스토리 등록하기</h1>
          <p className="mt-2 text-gray-400">
            스토리 이름, 카테고리, 웹 에디터로 UX 평가 스토리를 등록합니다. HTML 파일을 열어 내용을 가져올 수도 있습니다.
          </p>
        </div>

        <Card className="bg-card/70">
          <CardHeader>
            <CardTitle>스토리 정보</CardTitle>
          </CardHeader>
          <CardContent>
            <UxEvaluationStoryForm categories={categories} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
