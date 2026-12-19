import { requireMember } from "@/lib/member-auth"
import { getPaymentHistoryByUserId } from "@/db/queries/ux-payments"
import { mapPaymentHistoryListForClient } from "@/lib/dto-mappers"
import {
  PAYMENT_SORT_OPTIONS,
  type PaymentSortValue,
} from "@/lib/ux-class-defaults"
import SortSelect from "@/components/admin/SortSelect"
import UxReportActions from "@/components/ux/UxReportActions"
import { Card, CardContent } from "@/components/ui/card"

export const dynamic = "force-dynamic"

function parsePaymentSort(value: string | undefined): PaymentSortValue {
  if (value === "name" || value === "uxClass" || value === "paidAt") {
    return value
  }
  return "paidAt"
}

function formatDisplayDate(value: string): string {
  return new Date(value).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
}

export default async function MemberDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string }>
}) {
  const userId = await requireMember()
  const params = await searchParams
  const sort = parsePaymentSort(params.sort)
  const payments = await getPaymentHistoryByUserId(userId, sort)
  const clientPayments = mapPaymentHistoryListForClient(payments)

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e]">
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">회원 대시보드</h1>
          <p className="text-gray-400 mt-2">결제한 UX 평가 보고서 내역을 확인할 수 있습니다.</p>
        </div>

        <div className="flex justify-start">
          <SortSelect
            value={sort}
            options={PAYMENT_SORT_OPTIONS}
            pathname="/dashboard"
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
                  {clientPayments.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                        결제 내역이 없습니다.
                      </td>
                    </tr>
                  ) : (
                    clientPayments.map((payment) => (
                      <tr key={payment.id} className="border-b last:border-0">
                        <td className="px-4 py-4 whitespace-nowrap">
                          {formatDisplayDate(payment.paidAt)}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">UX Class {payment.uxClass}</td>
                        <td className="px-4 py-4 font-medium">{payment.companyName}</td>
                        <td className="px-4 py-4">
                          <UxReportActions
                            companyId={payment.companyId}
                            companyName={payment.companyName}
                            downloadPrice={payment.downloadPrice}
                            hasPaid={true}
                            summaryFileName={payment.uxSummaryFileName}
                            detailFileName={payment.uxDetailFileName}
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
      </div>
    </div>
  )
}
