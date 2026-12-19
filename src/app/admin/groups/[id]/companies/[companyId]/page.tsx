import Link from "next/link"
import { notFound } from "next/navigation"
import { requireAdmin } from "@/lib/admin-auth"
import { getUxGroupById } from "@/db/queries/ux-groups"
import { getUxCompanyByIdAndGroupId } from "@/db/queries/ux-companies"
import { mapCompanyManagementForClient } from "@/lib/admin-dto-mappers"
import CompanyForm from "@/components/admin/CompanyForm"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export const dynamic = "force-dynamic"

export default async function AdminEditCompanyPage({
  params,
}: {
  params: Promise<{ id: string; companyId: string }>
}) {
  await requireAdmin()
  const { id, companyId } = await params
  const groupId = Number(id)
  const parsedCompanyId = Number(companyId)
  if (
    !Number.isInteger(groupId) ||
    groupId <= 0 ||
    !Number.isInteger(parsedCompanyId) ||
    parsedCompanyId <= 0
  ) {
    notFound()
  }

  const [group, company] = await Promise.all([
    getUxGroupById(groupId),
    getUxCompanyByIdAndGroupId(parsedCompanyId, groupId),
  ])

  if (!group || !company) {
    notFound()
  }

  const clientCompany = mapCompanyManagementForClient(company)

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e]">
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <div>
          <Link href={`/admin/groups/${groupId}`} className="text-sm text-blue-400 hover:underline">
            회사 목록으로 돌아가기
          </Link>
          <h1 className="text-3xl font-bold text-white mt-2">회사 정보 수정</h1>
          <p className="text-gray-400 mt-2">{clientCompany.name} 정보를 수정합니다.</p>
        </div>

        <Card className="bg-card/70">
          <CardHeader>
            <CardTitle>회사 정보</CardTitle>
          </CardHeader>
          <CardContent>
            <CompanyForm groupId={groupId} company={clientCompany} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
