import { db } from '@/db'
import { 
  portfolios, 
  contractors 
} from '@/db/schema'
import { eq, desc, and } from 'drizzle-orm'

// 업체별 포트폴리오 목록 조회
export async function getPortfoliosByContractorId(contractorId: number) {
  return await db
    .select()
    .from(portfolios)
    .where(and(
      eq(portfolios.contractorId, contractorId),
      eq(portfolios.isPublic, true)
    ))
    .orderBy(desc(portfolios.featuredOrder), desc(portfolios.createdAt))
}

// 개별 포트폴리오 상세 조회
export async function getPortfolioById(portfolioId: number) {
  const result = await db
    .select()
    .from(portfolios)
    .where(and(
      eq(portfolios.id, portfolioId),
      eq(portfolios.isPublic, true)
    ))
    .limit(1)

  return result[0] || null
}

// 추천 포트폴리오 조회 (홈페이지용)
export async function getFeaturedPortfolios(limit: number = 6) {
  return await db
    .select({
      id: portfolios.id,
      contractorId: portfolios.contractorId,
      title: portfolios.title,
      description: portfolios.description,
      serviceType: portfolios.serviceType,
      projectDuration: portfolios.projectDuration,
      projectCost: portfolios.projectCost,
      location: portfolios.location,
      images: portfolios.images,
      videos: portfolios.videos,
      customerSatisfaction: portfolios.customerSatisfaction,
      customerTestimonial: portfolios.customerTestimonial,
      projectYear: portfolios.projectYear,
      isPublic: portfolios.isPublic,
      createdAt: portfolios.createdAt,
      updatedAt: portfolios.updatedAt,
      // 업체 정보도 함께 조회
      businessName: contractors.businessName,
      contractorLocation: contractors.location,
      averageRating: contractors.averageRating,
      totalReviews: contractors.totalReviews,
    })
    .from(portfolios)
    .innerJoin(contractors, eq(portfolios.contractorId, contractors.id))
    .where(eq(portfolios.isPublic, true))
    .orderBy(desc(portfolios.featuredOrder), desc(portfolios.createdAt))
    .limit(limit)
}

// 최근 포트폴리오 조회
export async function getRecentPortfolios(limit: number = 8) {
  return await db
    .select({
      id: portfolios.id,
      contractorId: portfolios.contractorId,
      title: portfolios.title,
      description: portfolios.description,
      serviceType: portfolios.serviceType,
      projectCost: portfolios.projectCost,
      location: portfolios.location,
      images: portfolios.images,
      projectYear: portfolios.projectYear,
      createdAt: portfolios.createdAt,
      // 업체 정보도 함께 조회
      businessName: contractors.businessName,
      contractorLocation: contractors.location,
      averageRating: contractors.averageRating,
      totalReviews: contractors.totalReviews,
    })
    .from(portfolios)
    .innerJoin(contractors, eq(portfolios.contractorId, contractors.id))
    .where(eq(portfolios.isPublic, true))
    .orderBy(desc(portfolios.createdAt))
    .limit(limit)
}
