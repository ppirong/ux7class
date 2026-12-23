import Link from "next/link"
import { requireAdmin } from "@/lib/admin-auth"
import { ensureDefaultAdmin } from "@/db/queries/admins"
import { getUxGroupsForAdmin } from "@/db/queries/ux-groups"
import { getAllUxEvaluationRequests } from "@/db/queries/ux-evaluation-requests"
import {
  getMonthlyPaymentStats,
  getPaymentEventsForAdmin,
  getTotalPaymentStats,
} from "@/db/queries/ux-payments"
import {
  mapGroupsManagementForClient,
  mapPaymentEventsManagementForClient,
  mapPaymentStatsManagementForClient,
  mapUxEvaluationRequestsManagementForClient,
} from "@/lib/admin-dto-mappers"
import { abortStaleRequestedPayments } from "@/lib/ux-payment-lifecycle"
import { getKoreaMonthRange } from "@/lib/korea-month-range"
import { loadAdminCategories, formatAdminDate } from "@/lib/admin-page-data"
import {
  GROUP_SORT_OPTIONS,
  type GroupSortValue,
} from "@/lib/ux-class-defaults"
import CreateGroupDialog from "@/components/admin/CreateGroupDialog"
import CategoryManager from "@/components/admin/CategoryManager"
import SortSelect from "@/components/admin/SortSelect"
import ClickableTableRow from "@/components/admin/ClickableTableRow"
import AdminUxEvaluationRequestList from "@/components/admin/AdminUxEvaluationRequestList"
import AdminPaymentStatsSection from "@/components/admin/AdminPaymentStatsSection"
import AdminPaymentEventList from "@/components/admin/AdminPaymentEventList"
import { Card, CardContent } from "@/components/ui/card"

export const dynamic = "force-dynamic"

type AdminDashboardTab = "groups" | "requests" | "payments"

function parseGroupSort(value: string | undefined): GroupSortValue {
  if (value === "name" || value === "companyCount" || value === "createdAt") {
    return value
  }
  return "createdAt"
}

function parseAdminDashboardTab(value: string | undefined): AdminDashboardTab {
  if (value === "requests" || value === "payments") {
    return value
  }
  return "groups"
}

function AdminDashboardTabLink({
  href,
  active,
  children,
}: {
  href: string
  active: boolean
  children: string
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors ${
        active
          ? "bg-white text-gray-900"
          : "bg-gray-800/70 text-gray-300 hover:bg-gray-700/70 hover:text-white"
      }`}
    >
      {children}
    </Link>
  )
}

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string; tab?: string }>
}) {
  await requireAdmin()
  await ensureDefaultAdmin()
  await abortStaleRequestedPayments()

  const params = await searchParams
  const tab = parseAdminDashboardTab(params.tab)
  const sort = parseGroupSort(params.sort)
  const { monthStart, monthEnd } = getKoreaMonthRange()
  const [groups, categories, requests, totalStats, monthlyStats, paymentEvents] =
    await Promise.all([
      tab === "groups" ? getUxGroupsForAdmin(sort) : Promise.resolve([]),
      loadAdminCategories(),
      tab === "requests" ? getAllUxEvaluationRequests() : Promise.resolve([]),
      getTotalPaymentStats(),
      getMonthlyPaymentStats(monthStart, monthEnd),
      tab === "payments" ? getPaymentEventsForAdmin() : Promise.resolve([]),
    ])
  const clientGroups = mapGroupsManagementForClient(groups)
  const clientRequests = mapUxEvaluationRequestsManagementForClient(requests)
  const clientTotalStats = mapPaymentStatsManagementForClient(totalStats)
  const clientMonthlyStats = mapPaymentStatsManagementForClient(monthlyStats)
  const clientPaymentEvents = mapPaymentEventsManagementForClient(paymentEvents)

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e]">
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">관리자 대시보드</h1>
          <p className="text-gray-400 mt-2">
            그룹, UX 평가 요청, 결제 현황을 관리합니다.
          </p>
        </div>

        <AdminPaymentStatsSection
          title="총 결제 현황"
          stats={clientTotalStats}
          amountLabel="총 결제 금액"
          completedLabel="총 결제 완료 수"
          failedLabel="총 결제 실패 수"
        />
        <AdminPaymentStatsSection
          title="월간 결제 현황"
          stats={clientMonthlyStats}
          amountLabel="월간 총 결제 금액"
          completedLabel="월간 결제 완료 수"
          failedLabel="월간 결제 실패 수"
        />

        <div className="flex flex-wrap gap-2">
          <AdminDashboardTabLink href="/admin?tab=groups" active={tab === "groups"}>
            그룹 목록
          </AdminDashboardTabLink>
          <AdminDashboardTabLink href="/admin?tab=requests" active={tab === "requests"}>
            UX 평가 요청 목록
          </AdminDashboardTabLink>
          <AdminDashboardTabLink href="/admin?tab=payments" active={tab === "payments"}>
            결제현황
          </AdminDashboardTabLink>
        </div>

        {tab === "payments" ? (
          <AdminPaymentEventList events={clientPaymentEvents} />
        ) : tab === "groups" ? (
          <>
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <SortSelect
                value={sort}
                options={GROUP_SORT_OPTIONS}
                pathname="/admin"
                extraParams={{ tab: "groups" }}
              />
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
          </>
        ) : (
          <AdminUxEvaluationRequestList requests={clientRequests} />
        )}
      </div>
    </div>
  )
}
