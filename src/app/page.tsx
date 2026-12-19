import { Suspense } from "react";
import { getContractorsWithSummary } from "@/db/queries/contractors";
import { getLatestPortfoliosByContractor } from "@/db/queries/portfolios";
import ContractorGrid from "@/components/ContractorGrid";
import HeroSection from "@/components/HeroSection";
import FeaturedPortfolios from "@/components/FeaturedPortfolios";
import { ContractorGridSkeleton } from "@/components/skeletons";
import BreadcrumbWrapper from "@/components/BreadcrumbWrapper";
import QuoteRequestSection from "@/components/QuoteRequestSection";
import HomepageUxCompanySection from "@/components/ux/HomepageUxCompanySection";
import { defaultBreadcrumbItems } from "@/lib/breadcrumb-items";
import { getHomepageUxCompanies } from "@/db/queries/ux-companies";
import { getPaidCompanyIdsByUserId } from "@/db/queries/ux-payments";
import { getOptionalMemberId } from "@/lib/member-auth";
import { mapHomepageCompaniesForClient } from "@/lib/dto-mappers";
import type { CompanySortValue } from "@/lib/ux-class-defaults";

// 프로덕션 환경에서 새로운 업체 데이터가 즉시 반영되도록 강제 동적 렌더링
export const dynamic = 'force-dynamic';
// 캐시를 완전히 비활성화하여 실시간 데이터 반영
export const revalidate = 0;

function parseCompanySort(value: string | undefined): CompanySortValue {
  if (
    value === "name" ||
    value === "uxClass" ||
    value === "viewCount" ||
    value === "downloadCount" ||
    value === "createdAt"
  ) {
    return value;
  }
  return "createdAt";
}

async function getHomePageData(sort: CompanySortValue) {
  try {
    const userId = await getOptionalMemberId();
    const [contractors, latestPortfolios, homepageCompanies, paidCompanyIds] = await Promise.all([
      getContractorsWithSummary(12),
      getLatestPortfoliosByContractor(),
      getHomepageUxCompanies(sort),
      userId ? getPaidCompanyIdsByUserId(userId) : Promise.resolve([]),
    ]);

    return {
      contractors,
      latestPortfolios,
      homepageCompanies: mapHomepageCompaniesForClient(homepageCompanies, paidCompanyIds),
    };
  } catch (error) {
    console.error('홈페이지 데이터 로딩 오류:', error);
    return { contractors: [], latestPortfolios: [], homepageCompanies: [] };
  }
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string }>;
}) {
  const params = await searchParams;
  const sort = parseCompanySort(params.sort);
  const { contractors, latestPortfolios, homepageCompanies } = await getHomePageData(sort);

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
      <HeroSection />

      {/* CTA Section */}
      <QuoteRequestSection />

      {/* UX Evaluation Reports Section */}
      <HomepageUxCompanySection companies={homepageCompanies} sort={sort} />

      {/* Featured Contractors Section */}
      <section className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              검증된 전문 업체
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              고객 만족도와 전문성을 인정받은 시공업체들을 만나보세요
            </p>
          </div>

          <Suspense fallback={<ContractorGridSkeleton />}>
            <ContractorGrid contractors={contractors} />
          </Suspense>
        </div>
      </section>

      {/* Latest Portfolios by Contractor Section */}
      {latestPortfolios.length > 0 && (
        <section className="py-16 px-6 bg-gradient-to-r from-gray-900/50 to-gray-800/50">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                최신 시공 사례
              </h2>
              <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                각 시공업체별 최신 포트폴리오 3개씩을 확인해보세요
              </p>
            </div>

            <Suspense fallback={<ContractorGridSkeleton />}>
              <FeaturedPortfolios portfolios={latestPortfolios} />
            </Suspense>
          </div>
        </section>
      )}
      </div>
      </BreadcrumbWrapper>
    </Suspense>
  );
}
