import { db } from '@/db'
import { 
  portfolios, 
  contractors 
} from '@/db/schema'
import { eq, desc, and } from 'drizzle-orm'

// 포트폴리오 생성 데이터 타입 정의
export interface CreatePortfolioData {
  contractorId: number
  title: string
  description?: string | null
  serviceType: string
  projectDuration?: number | null
  projectCost?: string | null
  projectYear?: number | null
  location?: string | null
  images: string[]
  isPublic?: boolean
}

// 사용자 ID로 업체 ID 조회
export async function getContractorIdByUserId(userId: string) {
  const result = await db
    .select({ id: contractors.id })
    .from(contractors)
    .where(eq(contractors.clerkUserId, userId))
    .limit(1)
  
  return result[0]?.id || null
}

// 포트폴리오 생성
export async function createPortfolio(data: CreatePortfolioData) {
  const result = await db
    .insert(portfolios)
    .values({
      contractorId: data.contractorId,
      title: data.title.trim(),
      description: data.description?.trim() || null,
      serviceType: data.serviceType.trim(),
      projectDuration: data.projectDuration,
      projectCost: data.projectCost?.trim() || null,
      projectYear: data.projectYear,
      location: data.location || null,
      images: data.images,
      isPublic: data.isPublic ?? true,
    })
    .returning()
  
  return result[0] || null
}

// 사용자별 포트폴리오 목록 조회 (인증된 사용자)
export async function getPortfoliosByUserId(userId: string) {
  const contractorId = await getContractorIdByUserId(userId)
  if (!contractorId) return []
  
  return await db
    .select()
    .from(portfolios)
    .where(eq(portfolios.contractorId, contractorId))
    .orderBy(desc(portfolios.createdAt))
}

// 업체별 포트폴리오 목록 조회 (작업연도 최신순)
export async function getPortfoliosByContractorId(contractorId: number) {
  return await db
    .select()
    .from(portfolios)
    .where(and(
      eq(portfolios.contractorId, contractorId),
      eq(portfolios.isPublic, true)
    ))
    .orderBy(desc(portfolios.projectYear), desc(portfolios.createdAt))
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

// 사용자별 개별 포트폴리오 조회 (편집용)
export async function getPortfolioByIdForUser(portfolioId: number, userId: string) {
  const contractorId = await getContractorIdByUserId(userId)
  if (!contractorId) return null
  
  const result = await db
    .select()
    .from(portfolios)
    .where(and(
      eq(portfolios.id, portfolioId),
      eq(portfolios.contractorId, contractorId)
    ))
    .limit(1)

  return result[0] || null
}

// 포트폴리오 업데이트 데이터 타입 정의
export interface UpdatePortfolioData {
  title?: string
  description?: string | null
  serviceType?: string
  projectDuration?: number | null
  projectCost?: string | null
  projectYear?: number | null
  location?: string | null
  images?: string[]
}

// 포트폴리오 업데이트
export async function updatePortfolio(
  portfolioId: number, 
  userId: string, 
  data: UpdatePortfolioData
) {
  const contractorId = await getContractorIdByUserId(userId)
  if (!contractorId) return null
  
  // 권한 확인 - 사용자가 소유한 포트폴리오인지 확인
  const existingPortfolio = await db
    .select()
    .from(portfolios)
    .where(and(
      eq(portfolios.id, portfolioId),
      eq(portfolios.contractorId, contractorId)
    ))
    .limit(1)
  
  if (existingPortfolio.length === 0) {
    return null
  }
  
  const result = await db
    .update(portfolios)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(portfolios.id, portfolioId))
    .returning()
  
  return result[0] || null
}

// 포트폴리오 삭제
export async function deletePortfolio(portfolioId: number, userId: string) {
  const contractorId = await getContractorIdByUserId(userId)
  if (!contractorId) return false
  
  // 권한 확인 - 사용자가 소유한 포트폴리오인지 확인
  const existingPortfolio = await db
    .select()
    .from(portfolios)
    .where(and(
      eq(portfolios.id, portfolioId),
      eq(portfolios.contractorId, contractorId)
    ))
    .limit(1)
  
  if (existingPortfolio.length === 0) {
    return false
  }
  
  await db
    .delete(portfolios)
    .where(eq(portfolios.id, portfolioId))
  
  return true
}

// 시공업체별 최신 포트폴리오 조회 (홈페이지용 - 업체 ID 순서로 각 업체별 3개씩)
export async function getLatestPortfoliosByContractor() {
  // 모든 시공업체를 ID 순서로 가져오기
  const allContractors = await db
    .select({
      id: contractors.id,
      businessName: contractors.businessName,
      location: contractors.location,
      averageRating: contractors.averageRating,
      totalReviews: contractors.totalReviews,
    })
    .from(contractors)
    .orderBy(contractors.id)

  // 각 업체별로 최신 포트폴리오 3개씩 조회
  const portfoliosByContractor = []
  
  for (const contractor of allContractors) {
    const contractorPortfolios = await db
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
        // 업체 정보 추가
        businessName: contractors.businessName,
        contractorLocation: contractors.location,
        averageRating: contractors.averageRating,
        totalReviews: contractors.totalReviews,
      })
      .from(portfolios)
      .innerJoin(contractors, eq(portfolios.contractorId, contractors.id))
      .where(and(
        eq(portfolios.contractorId, contractor.id),
        eq(portfolios.isPublic, true)
      ))
      .orderBy(desc(portfolios.projectYear), desc(portfolios.createdAt))
      .limit(3)
    
    // 포트폴리오가 있는 업체만 추가
    if (contractorPortfolios.length > 0) {
      portfoliosByContractor.push(...contractorPortfolios)
    }
  }
  
  return portfoliosByContractor
}

// 업체의 포트폴리오 네비게이션 정보 조회 (이전/다음 포트폴리오 ID)
export async function getPortfolioNavigation(contractorId: number, currentPortfolioId: number) {
  // 해당 업체의 모든 공개 포트폴리오를 순서대로 조회
  const portfolioList = await db
    .select({
      id: portfolios.id,
      title: portfolios.title
    })
    .from(portfolios)
    .where(and(
      eq(portfolios.contractorId, contractorId),
      eq(portfolios.isPublic, true)
    ))
    .orderBy(desc(portfolios.projectYear), desc(portfolios.createdAt))

  if (portfolioList.length === 0) {
    return { prevPortfolio: null, nextPortfolio: null, totalCount: 0, currentIndex: -1 }
  }

  // 현재 포트폴리오의 인덱스 찾기
  const currentIndex = portfolioList.findIndex(p => p.id === currentPortfolioId)
  
  if (currentIndex === -1) {
    return { prevPortfolio: null, nextPortfolio: null, totalCount: portfolioList.length, currentIndex: -1 }
  }

  // 이전/다음 포트폴리오 결정
  const prevPortfolio = currentIndex > 0 ? portfolioList[currentIndex - 1] : null
  const nextPortfolio = currentIndex < portfolioList.length - 1 ? portfolioList[currentIndex + 1] : null

  return {
    prevPortfolio,
    nextPortfolio,
    totalCount: portfolioList.length,
    currentIndex: currentIndex + 1 // 1-based index for display
  }
}
