import { Suspense } from "react";
import HeroSection from "@/components/HeroSection";
import BreadcrumbWrapper from "@/components/BreadcrumbWrapper";
import QuoteRequestSection from "@/components/QuoteRequestSection";
import HomepageUxCompanySection from "@/components/ux/HomepageUxCompanySection";
import { defaultBreadcrumbItems } from "@/lib/breadcrumb-items";
import {
  getHomepageUxCompanies,
  getHomepageUxCompanyCount,
  getUxReportDownloadCount,
  getUxReportUploadCount,
} from "@/db/queries/ux-companies";
import { getHomepageCategoryTree } from "@/db/queries/categories";
import { getUxEvaluationRequestCount } from "@/db/queries/ux-evaluation-requests";
import { getPaidCompanyIdsByUserId } from "@/db/queries/ux-payments";
import { getOptionalMemberId } from "@/lib/member-auth";
import {
  mapHomepageCategoryTreeForClient,
  mapHomepageCompaniesForClient,
  mapHomepageStatsForClient,
} from "@/lib/dto-mappers";
import type {
  ClientHomepageMajorCategory,
  ClientHomepageStats,
} from "@/lib/dto-mappers";
import { parseCompanySort, type CompanySortValue } from "@/lib/ux-class-defaults";

const EMPTY_HOMEPAGE_STATS: ClientHomepageStats = {
  reportUploadCount: 0,
  reportDownloadCount: 0,
  evaluationRequestCount: 0,
};

// 프로덕션 환경에서 새로운 업체 데이터가 즉시 반영되도록 강제 동적 렌더링
export const dynamic = 'force-dynamic';
// 캐시를 완전히 비활성화하여 실시간 데이터 반영
export const revalidate = 0;

function parseCategoryId(value: string | undefined): number | null {
  if (!value) {
    return null;
  }
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
}

function resolveHomepageCategoryFilters(
  categories: ClientHomepageMajorCategory[],
  majorValue: string | undefined,
  midValue: string | undefined
): { majorCategoryId: number | null; midCategoryId: number | null } {
  const majorCategoryId = parseCategoryId(majorValue);
  const selectedMajor =
    categories.find((category) => category.id === majorCategoryId) ?? null;

  if (!selectedMajor) {
    return { majorCategoryId: null, midCategoryId: null };
  }

  const midCategoryId = parseCategoryId(midValue);
  const selectedMid =
    selectedMajor.midCategories.find((category) => category.id === midCategoryId) ??
    null;

  return {
    majorCategoryId: selectedMajor.id,
    midCategoryId: selectedMid?.id ?? null,
  };
}

async function getHomePageData(
  sort: CompanySortValue,
  majorValue: string | undefined,
  midValue: string | undefined
) {
  try {
    const userId = await getOptionalMemberId();
    const [categoryTree, paidCompanyIds, reportUploadCount, reportDownloadCount, evaluationRequestCount, totalCount] =
      await Promise.all([
        getHomepageCategoryTree(),
        userId ? getPaidCompanyIdsByUserId(userId) : Promise.resolve([]),
        getUxReportUploadCount(),
        getUxReportDownloadCount(),
        getUxEvaluationRequestCount(),
        getHomepageUxCompanyCount(),
      ]);

    const categories = mapHomepageCategoryTreeForClient(categoryTree);
    const filters = resolveHomepageCategoryFilters(categories, majorValue, midValue);
    const homepageCompanies = await getHomepageUxCompanies(sort, {
      majorCategoryId: filters.majorCategoryId ?? undefined,
      midCategoryId: filters.midCategoryId ?? undefined,
    });

    return {
      homepageCompanies: mapHomepageCompaniesForClient(homepageCompanies, paidCompanyIds),
      homepageStats: mapHomepageStatsForClient({
        reportUploadCount,
        reportDownloadCount,
        evaluationRequestCount,
      }),
      categories,
      totalCount,
      majorCategoryId: filters.majorCategoryId,
      midCategoryId: filters.midCategoryId,
    };
  } catch (error) {
    console.error('홈페이지 데이터 로딩 오류:', error);
    return {
      homepageCompanies: [],
      homepageStats: EMPTY_HOMEPAGE_STATS,
      categories: [],
      totalCount: 0,
      majorCategoryId: null,
      midCategoryId: null,
    };
  }
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string; major?: string; mid?: string }>;
}) {
  const params = await searchParams;
  const sort = parseCompanySort(params.sort);
  const {
    homepageCompanies,
    homepageStats,
    categories,
    totalCount,
    majorCategoryId,
    midCategoryId,
  } = await getHomePageData(sort, params.major, params.mid);

  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e]">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center space-y-4">
            <div className="w-8 h-8 border-4 border-gray-600 border-t-blue-400 rounded-full animate-spin mx-auto"></div>
            <p className="text-gray-200">페이지를 불러오고 있습니다...</p>
          </div>
        </div>
      </div>
    }>
      <BreadcrumbWrapper 
        pageName="home" 
        breadcrumbItem={defaultBreadcrumbItems.home()}
      >
      <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e]">
      {/* Hero Section */}
      <HeroSection stats={homepageStats} />

      {/* CTA Section */}
      <QuoteRequestSection />

      {/* UX Evaluation Reports Section */}
      <HomepageUxCompanySection
        companies={homepageCompanies}
        categories={categories}
        sort={sort}
        majorCategoryId={majorCategoryId}
        midCategoryId={midCategoryId}
        totalCount={totalCount}
      />
      </div>
      </BreadcrumbWrapper>
    </Suspense>
  );
}
