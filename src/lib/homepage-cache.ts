import { unstable_cache } from "next/cache"
import { getHomepageCategoryTree } from "@/db/queries/categories"
import {
  getHomepageUxCompanies,
  getHomepageUxReportNavigation,
  getUxReportDownloadCount,
  getUxReportUploadCount,
  type HomepageUxCompanySource,
} from "@/db/queries/ux-companies"
import { getUxEvaluationRequestCount } from "@/db/queries/ux-evaluation-requests"
import type { CompanySortValue } from "@/lib/ux-class-defaults"

export const HOMEPAGE_PUBLIC_CACHE_TAG = "homepage-public"

export interface HomepagePublicStats {
  reportUploadCount: number
  reportDownloadCount: number
  evaluationRequestCount: number
}

function reviveCompanyDates(
  row: HomepageUxCompanySource
): HomepageUxCompanySource {
  return {
    ...row,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
    detailReports: Array.isArray(row.detailReports) ? row.detailReports : [],
  }
}

async function loadHomepagePublicStats(): Promise<HomepagePublicStats> {
  const [reportUploadCount, reportDownloadCount, evaluationRequestCount] =
    await Promise.all([
      getUxReportUploadCount(),
      getUxReportDownloadCount(),
      getUxEvaluationRequestCount(),
    ])

  return {
    reportUploadCount,
    reportDownloadCount,
    evaluationRequestCount,
  }
}

export const getCachedHomepageCategoryTree = unstable_cache(
  async () => getHomepageCategoryTree(),
  ["homepage-category-tree"],
  { revalidate: 300, tags: [HOMEPAGE_PUBLIC_CACHE_TAG] }
)

export const getCachedHomepagePublicStats = unstable_cache(
  loadHomepagePublicStats,
  ["homepage-public-stats"],
  { revalidate: 60, tags: [HOMEPAGE_PUBLIC_CACHE_TAG] }
)

export const getCachedHomepageUxCompanies = unstable_cache(
  async (sort: CompanySortValue): Promise<HomepageUxCompanySource[]> => {
    const rows = await getHomepageUxCompanies(sort)
    return rows.map(reviveCompanyDates)
  },
  ["homepage-ux-companies"],
  { revalidate: 60, tags: [HOMEPAGE_PUBLIC_CACHE_TAG] }
)

export const getCachedHomepageUxReportNavigation = unstable_cache(
  async (currentCompanyId: number, sort: CompanySortValue) =>
    getHomepageUxReportNavigation(currentCompanyId, sort),
  ["homepage-ux-report-navigation"],
  { revalidate: 60, tags: [HOMEPAGE_PUBLIC_CACHE_TAG] }
)
