import { db } from '@/db'
import { 
  contractors, 
  portfolios, 
  mediaFiles 
} from '@/db/schema'
import { eq, desc, sql, and, ne } from 'drizzle-orm'

export interface ContractorWithSummary {
  id: number
  businessName: string
  description: string | null
  location: string
  serviceRadius: number | null
  totalExperience: number | null
  averageRating: string | null
  totalReviews: number | null
  totalJobs: number | null
  responseTimeHours: number | null
  isVerified: boolean | null
  hasBusinessLicense: boolean | null
  hasSumgoPayVerification: boolean | null
  isRocketResponse: boolean | null
  portfolioCount: number
  mediaCount: number
  portfolioList: Array<{
    id: number
    title: string
    description: string | null
    serviceType: string
    projectCost: number | null
    location: string | null
    projectYear: number | null
    customerSatisfaction: number | null
    images: unknown
  }>
  recentMedia: Array<{
    id: number
    filePath: string
    type: string
    originalFileName: string
  }>
}

// 홈페이지용 업체 목록 조회 (포트폴리오 및 미디어 요약 포함)
export async function getContractorsWithSummary(limit: number = 12): Promise<ContractorWithSummary[]> {
  try {
    // 기본 업체 정보 조회 (id=2 업체 제외)
    const contractorsData = await db
      .select({
        id: contractors.id,
        businessName: contractors.businessName,
        description: contractors.description,
        location: contractors.location,
        serviceRadius: contractors.serviceRadius,
        totalExperience: contractors.totalExperience,
        averageRating: contractors.averageRating,
        totalReviews: contractors.totalReviews,
        totalJobs: contractors.totalJobs,
        responseTimeHours: contractors.responseTimeHours,
        isVerified: contractors.isVerified,
        hasBusinessLicense: contractors.hasBusinessLicense,
        hasSumgoPayVerification: contractors.hasSumgoPayVerification,
        isRocketResponse: contractors.isRocketResponse,
      })
      .from(contractors)
      .where(ne(contractors.id, 2))
      .orderBy(contractors.id)
      .limit(limit)

    console.log(`getContractorsWithSummary: ${contractorsData.length}개의 업체 데이터 조회됨`, 
      contractorsData.map(c => ({ id: c.id, name: c.businessName }))
    );

  // 각 업체별로 포트폴리오 및 미디어 정보 조회
  const contractorsWithSummary = await Promise.all(
    contractorsData.map(async (contractor) => {
      // 포트폴리오 개수 조회
      const portfolioCountResult = await db
        .select({ count: sql<number>`count(*)` })
        .from(portfolios)
        .where(and(
          eq(portfolios.contractorId, contractor.id),
          eq(portfolios.isPublic, true)
        ))

      const portfolioCount = portfolioCountResult[0]?.count || 0

      // 포트폴리오 목록 조회 (최대 10개) - 완성 연도 최신순으로 정렬
      // projectYear가 있는 것을 우선하고, 그 다음에 연도 최신순, 마지막으로 생성일 최신순
      const portfolioListResult = await db
        .select({
          id: portfolios.id,
          title: portfolios.title,
          description: portfolios.description,
          serviceType: portfolios.serviceType,
          projectCost: portfolios.projectCost,
          location: portfolios.location,
          projectYear: portfolios.projectYear,
          customerSatisfaction: portfolios.customerSatisfaction,
          images: portfolios.images,
        })
        .from(portfolios)
        .where(and(
          eq(portfolios.contractorId, contractor.id),
          eq(portfolios.isPublic, true)
        ))
        .orderBy(
          // projectYear가 null이 아닌 것을 우선 정렬
          sql`CASE WHEN ${portfolios.projectYear} IS NOT NULL THEN 0 ELSE 1 END`,
          desc(portfolios.projectYear),
          desc(portfolios.createdAt)
        )
        .limit(10)

      const portfolioList = portfolioListResult || []

      // 미디어 파일 개수 조회
      const mediaCountResult = await db
        .select({ count: sql<number>`count(*)` })
        .from(mediaFiles)
        .where(and(
          eq(mediaFiles.contractorId, contractor.id),
          eq(mediaFiles.isPublic, true)
        ))

      const mediaCount = mediaCountResult[0]?.count || 0

      // 최근 미디어 파일 조회 (최대 3개)
      const recentMediaResult = await db
        .select({
          id: mediaFiles.id,
          filePath: mediaFiles.filePath,
          type: mediaFiles.type,
          originalFileName: mediaFiles.originalFileName,
        })
        .from(mediaFiles)
        .where(and(
          eq(mediaFiles.contractorId, contractor.id),
          eq(mediaFiles.isPublic, true)
        ))
        .orderBy(desc(mediaFiles.createdAt))
        .limit(3)

      return {
        ...contractor,
        portfolioCount,
        mediaCount,
        portfolioList,
        recentMedia: recentMediaResult,
      }
    })
  )

    return contractorsWithSummary
  } catch (error) {
    console.error('getContractorsWithSummary 오류:', error);
    throw error;
  }
}

// 개별 업체 상세 정보 조회 (프로필 페이지용)
export async function getContractorById(contractorId: number) {
  try {
    const result = await db
      .select()
      .from(contractors)
      .where(eq(contractors.id, contractorId))
      .limit(1)
    
    return result[0] || null;
  } catch (error) {
    console.error('getContractorById 오류:', contractorId, error);
    throw error
  }
}

// 사용자별 업체 정보 조회 (현재 로그인한 사용자의 업체 정보)
export async function getContractorByUserId(clerkUserId: string) {
  const result = await db
    .select()
    .from(contractors)
    .where(eq(contractors.clerkUserId, clerkUserId))
    .limit(1)

  return result[0] || null
}

export async function hasContractorByUserId(clerkUserId: string): Promise<boolean> {
  const result = await db
    .select({ id: contractors.id })
    .from(contractors)
    .where(eq(contractors.clerkUserId, clerkUserId))
    .limit(1)

  return result.length > 0
}

// 업체 검색 (이름, 지역, 서비스 타입으로 검색)
export async function searchContractors(searchTerm: string, limit: number = 12) {
  const contractorsData = await db
    .select({
      id: contractors.id,
      businessName: contractors.businessName,
      description: contractors.description,
      location: contractors.location,
      serviceRadius: contractors.serviceRadius,
      totalExperience: contractors.totalExperience,
      averageRating: contractors.averageRating,
      totalReviews: contractors.totalReviews,
      totalJobs: contractors.totalJobs,
      responseTimeHours: contractors.responseTimeHours,
      isVerified: contractors.isVerified,
      hasBusinessLicense: contractors.hasBusinessLicense,
      hasSumgoPayVerification: contractors.hasSumgoPayVerification,
      isRocketResponse: contractors.isRocketResponse,
    })
    .from(contractors)
    .where(
      sql`${contractors.businessName} ILIKE ${`%${searchTerm}%`} OR ${contractors.location} ILIKE ${`%${searchTerm}%`} OR ${contractors.description} ILIKE ${`%${searchTerm}%`}`
    )
    .orderBy(desc(contractors.totalJobs), desc(contractors.averageRating))
    .limit(limit)

  return contractorsData
}

// 위치 기반 업체 조회
export async function getContractorsByLocation(location: string, radius: number = 50, limit: number = 12) {
  const contractorsData = await db
    .select({
      id: contractors.id,
      businessName: contractors.businessName,
      description: contractors.description,
      location: contractors.location,
      serviceRadius: contractors.serviceRadius,
      totalExperience: contractors.totalExperience,
      averageRating: contractors.averageRating,
      totalReviews: contractors.totalReviews,
      totalJobs: contractors.totalJobs,
      responseTimeHours: contractors.responseTimeHours,
      isVerified: contractors.isVerified,
      hasBusinessLicense: contractors.hasBusinessLicense,
      hasSumgoPayVerification: contractors.hasSumgoPayVerification,
      isRocketResponse: contractors.isRocketResponse,
    })
    .from(contractors)
    .where(
      sql`${contractors.location} ILIKE ${`%${location}%`} AND ${contractors.serviceRadius} >= ${radius}`
    )
    .orderBy(desc(contractors.totalJobs), desc(contractors.averageRating))
    .limit(limit)

  return contractorsData
}

// 업체 등록
export async function createContractor(data: {
  clerkUserId: string
  businessName: string
  description: string
  serviceDetails?: string | null
  experienceDetails?: string | null
  location: string
  serviceRadius?: number
  phone: string
  totalExperience?: number | null
  employeeCount?: number
  contactHours?: string
  isVerified?: boolean
  hasBusinessLicense?: boolean
  hasSumgoPayVerification?: boolean
  isRocketResponse?: boolean
  acceptsCard?: boolean
  acceptsTransfer?: boolean
  acceptsCash?: boolean
  acceptsSumgoPay?: boolean
  canIssueTaxInvoice?: boolean
}) {
  const [contractor] = await db
    .insert(contractors)
    .values({
      clerkUserId: data.clerkUserId,
      businessName: data.businessName,
      description: data.description,
      serviceDetails: data.serviceDetails || null,
      experienceDetails: data.experienceDetails || null,
      location: data.location,
      serviceRadius: data.serviceRadius || 50,
      phone: data.phone,
      totalExperience: data.totalExperience || null,
      employeeCount: data.employeeCount || 1,
      contactHours: data.contactHours || '오전 9시 - 오후 6시',
      isVerified: data.isVerified || false,
      hasBusinessLicense: data.hasBusinessLicense || false,
      hasSumgoPayVerification: data.hasSumgoPayVerification || false,
      isRocketResponse: data.isRocketResponse || false,
      acceptsCard: data.acceptsCard || false,
      acceptsTransfer: data.acceptsTransfer || false,
      acceptsCash: data.acceptsCash || true,
      acceptsSumgoPay: data.acceptsSumgoPay || false,
      canIssueTaxInvoice: data.canIssueTaxInvoice || false,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    .returning()

  return contractor
}

// 업체 정보 수정
export async function updateContractor(
  clerkUserId: string,
  data: {
    businessName?: string
    description?: string
    serviceDetails?: string | null
    experienceDetails?: string | null
    location?: string
    serviceRadius?: number
    phone?: string
    totalExperience?: number | null
    employeeCount?: number
    contactHours?: string
    isVerified?: boolean
    hasBusinessLicense?: boolean
    hasSumgoPayVerification?: boolean
    isRocketResponse?: boolean
    acceptsCard?: boolean
    acceptsTransfer?: boolean
    acceptsCash?: boolean
    acceptsSumgoPay?: boolean
    canIssueTaxInvoice?: boolean
  }
) {
  const [contractor] = await db
    .update(contractors)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(contractors.clerkUserId, clerkUserId))
    .returning()

  return contractor
}

// 업체 중복 확인
export async function checkContractorExists(clerkUserId: string): Promise<boolean> {
  const result = await db
    .select({ id: contractors.id })
    .from(contractors)
    .where(eq(contractors.clerkUserId, clerkUserId))
    .limit(1)

  return result.length > 0
}

// 업체 네비게이션 정보 조회
export interface ContractorNavigation {
  prevContractor: { id: number; businessName: string } | null
  nextContractor: { id: number; businessName: string } | null
  currentIndex: number
  totalCount: number
}

export async function getContractorNavigation(contractorId: number): Promise<ContractorNavigation> {
  try {
    // 전체 업체 수 조회 (id=2 업체 제외)
    const totalCountResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(contractors)
      .where(ne(contractors.id, 2))
    
    const totalCount = totalCountResult[0]?.count || 0

    // 모든 업체 ID 목록 조회 (id=2 제외, id 순으로 정렬)
    const allContractors = await db
      .select({
        id: contractors.id,
        businessName: contractors.businessName,
      })
      .from(contractors)
      .where(ne(contractors.id, 2))
      .orderBy(contractors.id)

    // 현재 업체의 인덱스 찾기
    const currentIndex = allContractors.findIndex(c => c.id === contractorId)
    
    if (currentIndex === -1) {
      throw new Error('업체를 찾을 수 없습니다.')
    }

    // 이전 및 다음 업체 정보
    const prevContractor = currentIndex > 0 ? allContractors[currentIndex - 1] : null
    const nextContractor = currentIndex < allContractors.length - 1 ? allContractors[currentIndex + 1] : null

    return {
      prevContractor,
      nextContractor,
      currentIndex: currentIndex + 1, // 1-based index
      totalCount,
    }
  } catch (error) {
    console.error('getContractorNavigation 오류:', error)
    throw error
  }
}
