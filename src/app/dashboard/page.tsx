import Link from "next/link"
import { requireMember } from "@/lib/member-auth"
import { getPaymentHistoryByUserId } from "@/db/queries/ux-payments"
import { getUxEvaluationRequestsByUserId } from "@/db/queries/ux-evaluation-requests"
import {
  mapPaymentHistoryListForClient,
  mapUxEvaluationRequestsForClient,
} from "@/lib/dto-mappers"
import {
  PAYMENT_SORT_OPTIONS,
  type PaymentSortValue,
  formatUxClassLabel,
} from "@/lib/ux-class-defaults"
import SortSelect from "@/components/admin/SortSelect"
import UxReportActions from "@/components/ux/UxReportActions"
import UxEvaluationRequestListSection from "@/components/ux/UxEvaluationRequestListSection"
import { Card, CardContent } from "@/components/ui/card"

export const dynamic = "force-dynamic"

type DashboardTab = "payments" | "requests"

function parsePaymentSort(value: string | undefined): PaymentSortValue {
  if (value === "name" || value === "uxClass" || value === "paidAt") {
    return value
  }
  return "paidAt"
}

function parseDashboardTab(value: string | undefined): DashboardTab {
  return value === "requests" ? "requests" : "payments"
}

function formatDisplayDate(value: string): string {
  return new Date(value).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
}

function DashboardTabLink({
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

export default async function MemberDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string; tab?: string }>
}) {
  const [userId, params] = await Promise.all([requireMember(), searchParams])
  const tab = parseDashboardTab(params.tab)
  const sort = parsePaymentSort(params.sort)

  const payments =
    tab === "payments"
      ? mapPaymentHistoryListForClient(await getPaymentHistoryByUserId(userId, sort))
      : []
  const requests =
    tab === "requests"
      ? mapUxEvaluationRequestsForClient(await getUxEvaluationRequestsByUserId(userId))
      : []

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e]">
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">회원 대시보드</h1>
          <p className="text-gray-400 mt-2">
            결제 현황과 UX 평가 요청 목록을 확인할 수 있습니다.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <DashboardTabLink href="/dashboard?tab=payments" active={tab === "payments"}>
            결제 현황
          </DashboardTabLink>
          <DashboardTabLink href="/dashboard?tab=requests" active={tab === "requests"}>
            UX 평가 요청 목록
          </DashboardTabLink>
        </div>

        {tab === "payments" ? (
          <>
            <div className="flex justify-start">
              <SortSelect
                value={sort}
                options={PAYMENT_SORT_OPTIONS}
                pathname="/dashboard"
                extraParams={{ tab: "payments" }}
              />
            </div>

            <Card className="bg-card/70">
              <CardContent className="px-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-muted-foreground">
                        <th className="px-4 py-3 font-medium">결제날짜</th>
                        <th className="px-4 py-3 font-medium">UX Class</th>
                        <th className="px-4 py-3 font-medium">회사 이름</th>
                        <th className="px-4 py-3 font-medium">보고서</th>
                        <th className="px-4 py-3 font-medium">유료 다운로드 가격</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                            결제 내역이 없습니다.
                          </td>
                        </tr>
                      ) : (
                        payments.map((payment) => (
                          <tr key={payment.id} className="border-b last:border-0">
                            <td className="px-4 py-4 whitespace-nowrap">
                              {formatDisplayDate(payment.paidAt)}
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap">{formatUxClassLabel(payment.uxClass)}</td>
                            <td className="px-4 py-4 font-medium">{payment.companyName}</td>
                            <td className="px-4 py-4">
                              <UxReportActions
                                companyId={payment.companyId}
                                companyName={payment.companyName}
                                downloadPrice={payment.downloadPrice}
                                improvementDownloadPrice={payment.improvementDownloadPrice}
                                hasPaid={true}
                                summaryFileName={payment.uxSummaryFileName}
                                detailFileName={payment.uxDetailFileName}
                                improvementFileName={payment.uxImprovementFileName}
                                hasSummaryFile={payment.hasSummaryFile}
                                hasDetailFile={
                                  payment.hasDetailFile && payment.reportType === "detail"
                                }
                                hasImprovementFile={
                                  payment.hasImprovementFile &&
                                  payment.reportType === "improvement"
                                }
                                detailReports={payment.detailReports}
                              />
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap">
                              {payment.amount.toLocaleString("ko-KR")}원
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </>
        ) : (
          <UxEvaluationRequestListSection requests={requests} />
        )}
      </div>
    </div>
  )
}
