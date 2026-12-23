import Link from "next/link"
import { notFound } from "next/navigation"
import { requireAdmin } from "@/lib/admin-auth"
import { getUxGroupById } from "@/db/queries/ux-groups"
import { getUxCompaniesByGroupId } from "@/db/queries/ux-companies"
import { mapCompaniesManagementForClient, mapUxGroupForClient } from "@/lib/admin-dto-mappers"
import { formatAdminDate } from "@/lib/admin-page-data"
import {
  COMPANY_SORT_OPTIONS,
  formatUxClassLabel,
  type CompanySortValue,
} from "@/lib/ux-class-defaults"
import SortSelect from "@/components/admin/SortSelect"
import ClickableTableRow from "@/components/admin/ClickableTableRow"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Plus } from "lucide-react"

export const dynamic = "force-dynamic"

function parseCompanySort(value: string | undefined): CompanySortValue {
  if (
    value === "name" ||
    value === "uxClass" ||
    value === "viewCount" ||
    value === "downloadCount" ||
    value === "createdAt"
  ) {
    return value
  }
  return "createdAt"
}

export default async function AdminGroupCompaniesPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ sort?: string }>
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

  const query = await searchParams
  const sort = parseCompanySort(query.sort)
  const companies = await getUxCompaniesByGroupId(groupId, sort)
  const clientGroup = mapUxGroupForClient(group)
  const clientCompanies = mapCompaniesManagementForClient(companies)
  const categoryLabel = group.midCategoryName
    ? `${group.majorCategoryName} / ${group.midCategoryName}`
    : group.majorCategoryName

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e]">
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <div>
          <Link href="/admin" className="text-sm text-blue-400 hover:underline">
            대시보드로 돌아가기
          </Link>
          <h1 className="text-3xl font-bold text-white mt-2">{clientGroup.name}</h1>
          <p className="text-gray-400 mt-2">{categoryLabel} 그룹의 웹사이트 목록입니다.</p>
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <SortSelect
            value={sort}
            options={COMPANY_SORT_OPTIONS.map((option) =>
              option.value === "name"
                ? { value: option.value, label: "웹사이트이름순(오름차순)" }
                : option
            )}
            pathname={`/admin/groups/${groupId}`}
          />
          <div className="flex justify-end">
            <Button asChild>
              <Link href={`/admin/groups/${groupId}/companies/new`}>
                <Plus className="w-4 h-4" />
                웹사이트 생성
              </Link>
            </Button>
          </div>
        </div>

        <Card className="bg-card/70">
          <CardContent className="px-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="px-6 py-3 font-medium">등록날짜</th>
                    <th className="px-6 py-3 font-medium">UX Class</th>
                    <th className="px-6 py-3 font-medium">웹사이트 이름</th>
                    <th className="px-6 py-3 font-medium">조회 수</th>
                    <th className="px-6 py-3 font-medium">다운로드 수</th>
                  </tr>
                </thead>
                <tbody>
                  {clientCompanies.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                        등록된 웹사이트가 없습니다. 웹사이트 생성 버튼으로 첫 웹사이트를 등록해보세요.
                      </td>
                    </tr>
                  ) : (
                    clientCompanies.map((company) => (
                      <ClickableTableRow
                        key={company.id}
                        href={`/admin/groups/${groupId}/companies/${company.id}`}
                      >
                        <td className="px-6 py-4">{formatAdminDate(company.createdAt)}</td>
                        <td className="px-6 py-4">{formatUxClassLabel(company.uxClass)}</td>
                        <td className="px-6 py-4 font-medium">{company.name}</td>
                        <td className="px-6 py-4">{company.viewCount}</td>
                        <td className="px-6 py-4">{company.downloadCount}</td>
                      </ClickableTableRow>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
