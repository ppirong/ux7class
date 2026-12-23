import Link from "next/link"
import { notFound } from "next/navigation"
import { requireAdmin } from "@/lib/admin-auth"
import { getUxGroupById } from "@/db/queries/ux-groups"
import CompanyForm from "@/components/admin/CompanyForm"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export const dynamic = "force-dynamic"

export default async function AdminCreateCompanyPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireAdmin()
  const { id } = await params
  const groupId = Number(id)
  if (!Number.isInteger(groupId) || groupId <= 0) {
    notFound()
  }

  const group = await getUxGroupById(groupId)
  if (!group) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e]">
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <div>
          <Link href={`/admin/groups/${groupId}`} className="text-sm text-blue-400 hover:underline">
            웹사이트 목록으로 돌아가기
          </Link>
          <h1 className="text-3xl font-bold text-white mt-2">웹사이트 생성</h1>
          <p className="text-gray-400 mt-2">{group.name} 그룹에 새 웹사이트를 등록합니다.</p>
        </div>

        <Card className="bg-card/70">
          <CardHeader>
            <CardTitle>웹사이트 정보</CardTitle>
          </CardHeader>
          <CardContent>
            <CompanyForm groupId={groupId} websiteTerminology />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
