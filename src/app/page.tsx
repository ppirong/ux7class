import { Suspense } from "react";
import { getContractorsWithSummary } from "@/db/queries/contractors";
import { getLatestPortfoliosByContractor } from "@/db/queries/portfolios";
import ContractorGrid from "@/components/ContractorGrid";
import HeroSection from "@/components/HeroSection";
import FeaturedPortfolios from "@/components/FeaturedPortfolios";
import { ContractorGridSkeleton } from "@/components/skeletons";
import BreadcrumbWrapper from "@/components/BreadcrumbWrapper";
import QuoteRequestSection from "@/components/QuoteRequestSection";
import { defaultBreadcrumbItems } from "@/lib/breadcrumb-items";

// 프로덕션 환경에서 새로운 업체 데이터가 즉시 반영되도록 강제 동적 렌더링
export const dynamic = 'force-dynamic';
// 캐시를 완전히 비활성화하여 실시간 데이터 반영
export const revalidate = 0;

async function getHomePageData() {
  try {
    const [contractors, latestPortfolios] = await Promise.all([
      getContractorsWithSummary(12),
      getLatestPortfoliosByContractor()
    ]);

    return { contractors, latestPortfolios };
  } catch (error) {
    console.error('홈페이지 데이터 로딩 오류:', error);
    return { contractors: [], latestPortfolios: [] };
  }
}

export default async function Home() {
  const { contractors, latestPortfolios } = await getHomePageData();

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

      {/* Creative Animation Demo Section */}
      <section className="py-16 px-6 bg-gradient-to-r from-purple-900/30 to-indigo-900/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              🎨 Creative Animation Showcase
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              2024년 최신 트렌드를 반영한 혁신적인 카드 애니메이션 효과를 체험해보세요
            </p>
          </div>

          <div className="flex justify-center">
            <a 
              href="/creative-animation-demo"
              className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 rounded-full hover:from-purple-700 hover:via-pink-700 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl"
            >
              <span className="relative z-10 flex items-center space-x-2">
                <span>✨ 애니메이션 데모 체험하기</span>
                <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </span>
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-300"></div>
            </a>
          </div>

          <div className="mt-8 grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
            <div className="text-white">
              <div className="text-2xl mb-2">💧</div>
              <div className="text-sm text-gray-300">Liquid Glass</div>
            </div>
            <div className="text-white">
              <div className="text-2xl mb-2">🔄</div>
              <div className="text-sm text-gray-300">Morphing</div>
            </div>
            <div className="text-white">
              <div className="text-2xl mb-2">🎯</div>
              <div className="text-sm text-gray-300">3D Parallax</div>
            </div>
            <div className="text-white">
              <div className="text-2xl mb-2">✨</div>
              <div className="text-sm text-gray-300">Holographic</div>
            </div>
            <div className="text-white">
              <div className="text-2xl mb-2">💥</div>
              <div className="text-sm text-gray-300">Particles</div>
            </div>
          </div>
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
