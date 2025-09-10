import { Suspense } from "react";
import { getContractorsWithSummary } from "@/db/queries/contractors";
import { getFeaturedPortfolios } from "@/db/queries/portfolios";
import ContractorGrid from "@/components/ContractorGrid";
import HeroSection from "@/components/HeroSection";
import FeaturedPortfolios from "@/components/FeaturedPortfolios";
import LoadingGrid from "@/components/LoadingGrid";
import BreadcrumbWrapper from "@/components/BreadcrumbWrapper";
import { defaultBreadcrumbItems } from "@/lib/breadcrumb-items";

// 프로덕션 환경에서 새로운 업체 데이터가 즉시 반영되도록 강제 동적 렌더링
export const dynamic = 'force-dynamic';
// 캐시를 완전히 비활성화하여 실시간 데이터 반영
export const revalidate = 0;

async function getHomePageData() {
  try {
    const [contractors, featuredPortfolios] = await Promise.all([
      getContractorsWithSummary(12),
      getFeaturedPortfolios(6)
    ]);

    return { contractors, featuredPortfolios };
  } catch (error) {
    console.error('홈페이지 데이터 로딩 오류:', error);
    return { contractors: [], featuredPortfolios: [] };
  }
}

export default async function Home() {
  const { contractors, featuredPortfolios } = await getHomePageData();

  return (
    <Suspense fallback={<div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e]" />}>
      <BreadcrumbWrapper 
        pageName="home" 
        breadcrumbItem={defaultBreadcrumbItems.home()}
      >
      <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e]">
      {/* Hero Section */}
      <HeroSection />

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-gradient-to-br from-purple-600/20 via-blue-600/20 to-teal-600/20 rounded-3xl p-12 border border-gray-700/50 backdrop-blur-sm">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              견적 요청하기
            </h2>
            <div className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto space-y-3">
              <p>간편하게 견적을 요청하고 여러 업체의 제안을 비교해보세요.</p>
              <p>무료로 상담받고 최적의 업체를 선택하실 수 있습니다.</p>
              <p className="text-sm text-gray-400 pt-2">
                💡 회원가입 후 견적을 요청하면 견적 요청 목록에 저장됩니다.<br />
                회원가입하지 않고 견적을 요청하면 제출한 견적 요청 내용을 확인할 수 없습니다.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="/quote-request/create">
                <button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl w-full sm:w-auto">
                  무료 견적 요청
                </button>
              </a>
            </div>
          </div>
        </div>
      </section>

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

          <Suspense fallback={<LoadingGrid />}>
            <ContractorGrid contractors={contractors} />
          </Suspense>
        </div>
      </section>

      {/* Featured Portfolios Section */}
      {featuredPortfolios.length > 0 && (
        <section className="py-16 px-6 bg-gradient-to-r from-gray-900/50 to-gray-800/50">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                주요 시공 사례
              </h2>
              <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                전문 업체들의 대표적인 시공 사례를 확인해보세요
              </p>
            </div>

            <Suspense fallback={<LoadingGrid />}>
              <FeaturedPortfolios portfolios={featuredPortfolios} />
            </Suspense>
          </div>
        </section>
      )}
      </div>
      </BreadcrumbWrapper>
    </Suspense>
  );
}
