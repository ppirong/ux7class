import HomepageUxCategoryFilters from "@/components/ux/HomepageUxCategoryFilters"
import HomepageUxPreferenceUrlSync from "@/components/ux/HomepageUxPreferenceUrlSync"
import HomepageUxReportsScrollKeeper from "@/components/ux/HomepageUxReportsScrollKeeper"
import HomepageUxSortSelect from "@/components/ux/HomepageUxSortSelect"
import UxReportCard from "@/components/ux/UxReportCard"
import type {
  ClientHomepageCompany,
  ClientHomepageMajorCategory,
} from "@/lib/dto-mappers"
import {
  COMPANY_SORT_OPTIONS,
  type CompanySortValue,
} from "@/lib/ux-class-defaults"

interface HomepageUxCompanySectionProps {
  companies: ClientHomepageCompany[]
  categories: ClientHomepageMajorCategory[]
  sort: CompanySortValue
  majorCategoryId: number | null
  midCategoryId: number | null
  totalCount: number
}

export default function HomepageUxCompanySection({
  companies,
  categories,
  sort,
  majorCategoryId,
  midCategoryId,
  totalCount,
}: HomepageUxCompanySectionProps) {
  return (
    <section id="ux-reports" className="py-16 px-6">
      <HomepageUxReportsScrollKeeper
        majorCategoryId={majorCategoryId}
        midCategoryId={midCategoryId}
        sort={sort}
      />
      <HomepageUxPreferenceUrlSync
        sort={sort}
        majorCategoryId={majorCategoryId}
        midCategoryId={midCategoryId}
      />
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            UX 평가 보고서
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            홈 페이지에 공개된 사이트의 UX Class와 평가 보고서를 확인할 수 있습니다.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <HomepageUxCategoryFilters
            categories={categories}
            majorCategoryId={majorCategoryId}
            midCategoryId={midCategoryId}
            sort={sort}
          />
          <div className="sm:ml-auto">
            <HomepageUxSortSelect
              value={sort}
              options={COMPANY_SORT_OPTIONS}
              majorCategoryId={majorCategoryId}
              midCategoryId={midCategoryId}
            />
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-sm text-gray-300">
            전체 {totalCount.toLocaleString("ko-KR")}개 중 {companies.length.toLocaleString("ko-KR")}개
          </p>

          {companies.length === 0 ? (
            <div className="rounded-xl border border-gray-700/50 bg-gray-900/50 px-6 py-12 text-center text-gray-400">
              홈 페이지에 노출된 UX 평가 보고서가 없습니다.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {companies.map((company) => (
                <UxReportCard key={company.id} company={company} sort={sort} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
