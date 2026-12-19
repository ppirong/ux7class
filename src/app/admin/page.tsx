import { requireAdmin } from "@/lib/admin-auth"
import { ensureDefaultAdmin } from "@/db/queries/admins"
import { getUxGroupsForAdmin } from "@/db/queries/ux-groups"
import { mapGroupsManagementForClient } from "@/lib/admin-dto-mappers"
import { loadAdminCategories, formatAdminDate } from "@/lib/admin-page-data"
import {
  GROUP_SORT_OPTIONS,
  type GroupSortValue,
} from "@/lib/ux-class-defaults"
import CreateGroupDialog from "@/components/admin/CreateGroupDialog"
import CategoryManager from "@/components/admin/CategoryManager"
import SortSelect from "@/components/admin/SortSelect"
import ClickableTableRow from "@/components/admin/ClickableTableRow"
import { Card, CardContent } from "@/components/ui/card"

export const dynamic = "force-dynamic"

function parseGroupSort(value: string | undefined): GroupSortValue {
  if (value === "name" || value === "companyCount" || value === "createdAt") {
    return value
  }
  return "createdAt"
}

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string }>
}) {
  await requireAdmin()
  await ensureDefaultAdmin()

  const params = await searchParams
  const sort = parseGroupSort(params.sort)
  const [groups, categories] = await Promise.all([
    getUxGroupsForAdmin(sort),
    loadAdminCategories(),
  ])
  const clientGroups = mapGroupsManagementForClient(groups)

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e]">
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">관리자 대시보드</h1>
          <p className="text-gray-400 mt-2">그룹을 등록하고 회사 목록을 관리합니다.</p>
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <SortSelect value={sort} options={GROUP_SORT_OPTIONS} pathname="/admin" />
          <div className="flex items-center justify-end gap-2">
            <CategoryManager categories={categories} />
            <CreateGroupDialog categories={categories} />
          </div>
        </div>

        <Card className="bg-card/70">
          <CardContent className="px-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="px-6 py-3 font-medium">등록 날짜</th>
                    <th className="px-6 py-3 font-medium">그룹 이름</th>
                    <th className="px-6 py-3 font-medium">카테고리</th>
                    <th className="px-6 py-3 font-medium">등록 회사 수</th>
                    <th className="px-6 py-3 font-medium">대표 회사</th>
                  </tr>
                </thead>
                <tbody>
                  {clientGroups.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                        등록된 그룹이 없습니다. 그룹 생성 버튼으로 첫 그룹을 만들어보세요.
                      </td>
                    </tr>
                  ) : (
                    clientGroups.map((group) => (
                      <ClickableTableRow key={group.id} href={`/admin/groups/${group.id}`}>
                        <td className="px-6 py-4">{formatAdminDate(group.createdAt)}</td>
                        <td className="px-6 py-4 font-medium">{group.name}</td>
                        <td className="px-6 py-4">{group.categoryLabel}</td>
                        <td className="px-6 py-4">{group.companyCount}</td>
                        <td className="px-6 py-4">
                          {group.representativeCompanies.length > 0
                            ? group.representativeCompanies.join(", ")
                            : "-"}
                        </td>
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
