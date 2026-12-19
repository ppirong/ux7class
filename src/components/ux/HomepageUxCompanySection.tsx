import SortSelect from "@/components/admin/SortSelect"
import UxReportActions from "@/components/ux/UxReportActions"
import { Card, CardContent } from "@/components/ui/card"
import type { ClientHomepageCompany } from "@/lib/dto-mappers"
import {
  COMPANY_SORT_OPTIONS,
  type CompanySortValue,
} from "@/lib/ux-class-defaults"

interface HomepageUxCompanySectionProps {
  companies: ClientHomepageCompany[]
  sort: CompanySortValue
}

function formatDisplayDate(value: string): string {
  return new Date(value).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
}

export default function HomepageUxCompanySection({
  companies,
  sort,
}: HomepageUxCompanySectionProps) {
  return (
    <section className="py-16 px-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            UX 평가 보고서
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            홈 페이지에 공개된 회사의 UX 평가 요약과 상세 보고서를 확인할 수 있습니다.
          </p>
        </div>

        <div className="flex justify-start">
          <SortSelect
            value={sort}
            options={COMPANY_SORT_OPTIONS}
            pathname="/"
            paramName="sort"
          />
        </div>

        <Card className="bg-card/70">
          <CardContent className="px-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="px-4 py-3 font-medium">등록날짜</th>
                    <th className="px-4 py-3 font-medium">UX Class</th>
                    <th className="px-4 py-3 font-medium">회사 이름</th>
                    <th className="px-4 py-3 font-medium">조회 수</th>
                    <th className="px-4 py-3 font-medium">다운로드 수</th>
                    <th className="px-4 py-3 font-medium">보고서</th>
                    <th className="px-4 py-3 font-medium">유료 다운로드 가격</th>
                  </tr>
                </thead>
                <tbody>
                  {companies.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                        홈 페이지에 노출된 UX 평가 보고서가 없습니다.
                      </td>
                    </tr>
                  ) : (
                    companies.map((company) => (
                      <tr key={company.id} className="border-b last:border-0">
                        <td className="px-4 py-4 whitespace-nowrap">
                          {formatDisplayDate(company.displayDate)}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">UX Class {company.uxClass}</td>
                        <td className="px-4 py-4 font-medium">{company.name}</td>
                        <td className="px-4 py-4">{company.viewCount}</td>
                        <td className="px-4 py-4">{company.downloadCount}</td>
                        <td className="px-4 py-4">
                          <UxReportActions
                            companyId={company.id}
                            companyName={company.name}
                            downloadPrice={company.downloadPrice}
                            hasPaid={company.hasPaid}
                            summaryFileName={company.uxSummaryFileName}
                            detailFileName={company.uxDetailFileName}
                          />
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          {company.downloadPrice.toLocaleString("ko-KR")}원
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
    </section>
  )
}
