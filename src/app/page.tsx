import { Suspense } from "react";
import { redirect } from "next/navigation";
import HeroSection from "@/components/HeroSection";
import BreadcrumbWrapper from "@/components/BreadcrumbWrapper";
import QuoteRequestSection from "@/components/QuoteRequestSection";
import UxEvaluationStorySection from "@/components/UxEvaluationStorySection";
import HomepageUxCompanySection from "@/components/ux/HomepageUxCompanySection";
import { defaultBreadcrumbItems } from "@/lib/breadcrumb-items";
import { getPaidCompanyIdsByUserId } from "@/db/queries/ux-payments";
import { getHomepagePreferencesByUserId } from "@/db/queries/ux-homepage-preferences";
import { getMemberCompanyVisitCountsByUserId } from "@/db/queries/ux-member-company-visits";
import { getOptionalMemberId } from "@/lib/member-auth";
import {
  getCachedHomepageCategoryTree,
  getCachedHomepagePublicStats,
  getCachedHomepageUxCompanies,
} from "@/lib/homepage-cache";
import {
  mapHomepageCategoryTreeForClient,
  mapHomepageCompaniesForClient,
  mapHomepageStatsForClient,
} from "@/lib/dto-mappers";
import type {
  ClientHomepageMajorCategory,
  ClientHomepageStats,
} from "@/lib/dto-mappers";
import {
  DEFAULT_COMPANY_SORT,
  parseCompanySort,
  type CompanySortValue,
} from "@/lib/ux-class-defaults";
import { buildHomepageQuery } from "@/lib/homepage-ux-state";

const EMPTY_HOMEPAGE_STATS: ClientHomepageStats = {
  reportUploadCount: 0,
  reportDownloadCount: 0,
  evaluationRequestCount: 0,
};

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

function hasExplicitHomepageParams(params: {
  sort?: string;
  major?: string;
  mid?: string;
}): boolean {
  return (
    params.sort !== undefined ||
    params.major !== undefined ||
    params.mid !== undefined
  );
}

function HomepageHeroFallback() {
  return (
    <section className="relative py-20 px-6">
      <div className="max-w-7xl mx-auto text-center space-y-6">
        <div className="h-16 bg-gray-800/60 rounded-lg w-64 mx-auto animate-pulse" />
        <div className="h-6 bg-gray-800/60 rounded w-96 max-w-full mx-auto animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto pt-8">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={`hero-stat-skeleton-${index}`} className="space-y-3">
              <div className="w-16 h-16 rounded-full bg-gray-800/60 mx-auto animate-pulse" />
              <div className="h-6 bg-gray-800/60 rounded w-16 mx-auto animate-pulse" />
              <div className="h-4 bg-gray-800/60 rounded w-40 mx-auto animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HomepageCompaniesFallback() {
  return (
    <section className="py-16 px-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="h-10 bg-gray-800/60 rounded w-56 mx-auto animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={`company-card-skeleton-${index}`}
              className="h-80 rounded-xl border border-gray-700/50 bg-gray-900/50 animate-pulse"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

async function HomepageHero() {
  try {
    const stats = await getCachedHomepagePublicStats();
    return <HeroSection stats={mapHomepageStatsForClient(stats)} />;
  } catch (error) {
    console.error("홈페이지 통계 로딩 오류:", error);
    return <HeroSection stats={EMPTY_HOMEPAGE_STATS} />;
  }
}

async function HomepageCompanies({
  sort,
  majorValue,
  midValue,
}: {
  sort: CompanySortValue;
  majorValue: string | undefined;
  midValue: string | undefined;
}) {
  try {
    const userId = await getOptionalMemberId();
    const emptyPaidCompanyIds: number[] = [];
    const emptyVisitCounts: Record<number, number> = {};
    const [categoryTree, homepageCompanies, paidCompanyIds, visitCounts] =
      await Promise.all([
        getCachedHomepageCategoryTree(),
        getCachedHomepageUxCompanies(sort),
        userId ? getPaidCompanyIdsByUserId(userId) : Promise.resolve(emptyPaidCompanyIds),
        userId
          ? getMemberCompanyVisitCountsByUserId(userId)
          : Promise.resolve(emptyVisitCounts),
      ]);

    const categories = mapHomepageCategoryTreeForClient(categoryTree);
    const filters = resolveHomepageCategoryFilters(categories, majorValue, midValue);
    const filteredCompanies = homepageCompanies.filter((company) => {
      if (
        filters.majorCategoryId !== null &&
        company.majorCategoryId !== filters.majorCategoryId
      ) {
        return false;
      }
      if (
        filters.midCategoryId !== null &&
        company.midCategoryId !== filters.midCategoryId
      ) {
        return false;
      }
      return true;
    });

    return (
      <HomepageUxCompanySection
        companies={mapHomepageCompaniesForClient(
          filteredCompanies,
          paidCompanyIds,
          visitCounts
        )}
        categories={categories}
        sort={sort}
        majorCategoryId={filters.majorCategoryId}
        midCategoryId={filters.midCategoryId}
        totalCount={homepageCompanies.length}
      />
    );
  } catch (error) {
    console.error("홈페이지 데이터 로딩 오류:", error);
    return (
      <HomepageUxCompanySection
        companies={[]}
        categories={[]}
        sort={sort}
        majorCategoryId={null}
        midCategoryId={null}
        totalCount={0}
      />
    );
  }
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string; major?: string; mid?: string }>;
}) {
  const params = await searchParams;
  const userId = await getOptionalMemberId();
  let sort = parseCompanySort(params.sort);
  let majorValue = params.major;
  let midValue = params.mid;

  if (!hasExplicitHomepageParams(params) && userId) {
    let savedRedirectPath: string | null = null;
    try {
      const savedPreferences = await getHomepagePreferencesByUserId(userId);
      if (savedPreferences) {
        sort = parseCompanySort(savedPreferences.sort);
        const savedMajorCategoryId = savedPreferences.majorCategoryId;
        const savedMidCategoryId = savedPreferences.midCategoryId;
        majorValue = savedMajorCategoryId ? String(savedMajorCategoryId) : undefined;
        midValue = savedMidCategoryId ? String(savedMidCategoryId) : undefined;

        const shouldRestoreSavedQuery =
          sort !== DEFAULT_COMPANY_SORT ||
          savedMajorCategoryId !== null ||
          savedMidCategoryId !== null;
        if (shouldRestoreSavedQuery) {
          savedRedirectPath = buildHomepageQuery({
            sort,
            majorCategoryId: savedMajorCategoryId,
            midCategoryId: savedMidCategoryId,
          });
        }
      }
    } catch (error) {
      console.error("홈 페이지 저장 설정 로딩 오류:", error);
    }

    if (savedRedirectPath) {
      redirect(savedRedirectPath);
    }
  }

  return (
    <BreadcrumbWrapper
      pageName="home"
      breadcrumbItem={defaultBreadcrumbItems.home()}
    >
      <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e]">
        <Suspense fallback={<HomepageHeroFallback />}>
          <HomepageHero />
        </Suspense>

        <UxEvaluationStorySection />

        <QuoteRequestSection />

        <Suspense fallback={<HomepageCompaniesFallback />}>
          <HomepageCompanies
            sort={sort}
            majorValue={majorValue}
            midValue={midValue}
          />
        </Suspense>
      </div>
    </BreadcrumbWrapper>
  );
}
