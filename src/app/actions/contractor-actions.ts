'use server'

import { z } from 'zod'
import { auth } from '@clerk/nextjs'
import { redirect } from 'next/navigation'
import { 
  createContractor, 
  updateContractor, 
  getContractorByUserId,
  checkContractorExists 
} from '@/db/queries/contractors'


// Contractor 등록/수정 스키마
const ContractorSchema = z.object({
  businessName: z.string().min(1, '사업자명은 필수입니다'),
  description: z.string().min(10, '설명은 최소 10자 이상이어야 합니다'),
  serviceDetails: z.string().optional(),
  experienceDetails: z.string().optional(),
  location: z.string().min(1, '지역은 필수입니다'),
  serviceRadius: z.number().min(1).max(500).optional(),
  phone: z.string().regex(/^010-\d{4}-\d{4}$/, '올바른 전화번호 형식이 아닙니다'),
  totalExperience: z.number().min(0).max(50).nullable().optional(),
  employeeCount: z.number().min(1).max(1000).optional(),
  contactHours: z.string().optional(),
  isVerified: z.boolean().optional(),
  hasBusinessLicense: z.boolean().optional(),
  hasSumgoPayVerification: z.boolean().optional(),
  isRocketResponse: z.boolean().optional(),
  acceptsCard: z.boolean().optional(),
  acceptsTransfer: z.boolean().optional(),
  acceptsCash: z.boolean().optional(),
  acceptsSumgoPay: z.boolean().optional(),
  canIssueTaxInvoice: z.boolean().optional(),
})

export type ContractorInput = z.infer<typeof ContractorSchema>

// 업체 등록 액션
export async function registerContractorAction(data: ContractorInput) {
  try {
    // 1. 인증 확인
    const { userId } = auth()
    if (!userId) {
      throw new Error('로그인이 필요합니다')
    }

    // 2. 데이터 검증
    const validatedData = ContractorSchema.parse(data)

    // 3. 중복 확인
    const exists = await checkContractorExists(userId)
    if (exists) {
      throw new Error('이미 등록된 시공업체입니다')
    }

    // 4. 업체 등록
    const contractor = await createContractor({
      clerkUserId: userId,
      businessName: validatedData.businessName,
      description: validatedData.description,
      serviceDetails: validatedData.serviceDetails || null,
      experienceDetails: validatedData.experienceDetails || null,
      location: validatedData.location,
      serviceRadius: validatedData.serviceRadius || 50,
      phone: validatedData.phone,
      totalExperience: validatedData.totalExperience || null,
      employeeCount: validatedData.employeeCount || 1,
      contactHours: validatedData.contactHours || '오전 9시 - 오후 6시',
      isVerified: validatedData.isVerified || false,
      hasBusinessLicense: validatedData.hasBusinessLicense || false,
      hasSumgoPayVerification: validatedData.hasSumgoPayVerification || false,
      isRocketResponse: validatedData.isRocketResponse || false,
      acceptsCard: validatedData.acceptsCard || false,
      acceptsTransfer: validatedData.acceptsTransfer || false,
      acceptsCash: validatedData.acceptsCash || true,
      acceptsSumgoPay: validatedData.acceptsSumgoPay || false,
      canIssueTaxInvoice: validatedData.canIssueTaxInvoice || false,
    })

    // 5. 성공 처리
    return {
      success: true,
      contractor,
      message: '시공업체 등록이 완료되었습니다'
    }
  } catch (error) {
    console.error('시공업체 등록 오류:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : '등록 중 오류가 발생했습니다'
    }
  }
}

// 업체 정보 수정 액션
export async function updateContractorAction(data: Partial<ContractorInput>) {
  try {
    // 1. 인증 확인
    const { userId } = auth()
    if (!userId) {
      throw new Error('로그인이 필요합니다')
    }

    // 2. 기존 업체 확인
    const exists = await checkContractorExists(userId)
    if (!exists) {
      throw new Error('등록된 시공업체 정보가 없습니다')
    }

    // 3. 데이터 검증 (부분 검증)
    const validatedData = ContractorSchema.partial().parse(data)

    // 4. 업체 정보 수정
    const contractor = await updateContractor(userId, {
      businessName: validatedData.businessName,
      description: validatedData.description,
      serviceDetails: validatedData.serviceDetails,
      experienceDetails: validatedData.experienceDetails,
      location: validatedData.location,
      serviceRadius: validatedData.serviceRadius,
      phone: validatedData.phone,
      totalExperience: validatedData.totalExperience,
      employeeCount: validatedData.employeeCount,
      contactHours: validatedData.contactHours,
      isVerified: validatedData.isVerified,
      hasBusinessLicense: validatedData.hasBusinessLicense,
      hasSumgoPayVerification: validatedData.hasSumgoPayVerification,
      isRocketResponse: validatedData.isRocketResponse,
      acceptsCard: validatedData.acceptsCard,
      acceptsTransfer: validatedData.acceptsTransfer,
      acceptsCash: validatedData.acceptsCash,
      acceptsSumgoPay: validatedData.acceptsSumgoPay,
      canIssueTaxInvoice: validatedData.canIssueTaxInvoice,
    })

    // 5. 성공 처리
    return {
      success: true,
      contractor,
      message: '시공업체 정보가 성공적으로 수정되었습니다'
    }
  } catch (error) {
    console.error('시공업체 정보 수정 오류:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : '수정 중 오류가 발생했습니다'
    }
  }
}

// 현재 사용자의 업체 정보 조회 액션
export async function getCurrentContractorAction() {
  try {
    // 1. 인증 확인
    const { userId } = auth()
    if (!userId) {
      throw new Error('로그인이 필요합니다')
    }

    // 2. 업체 정보 조회
    const contractor = await getContractorByUserId(userId)

    if (!contractor) {
      return {
        success: false,
        error: '등록된 시공업체 정보가 없습니다'
      }
    }

    // 3. 성공 처리
    return {
      success: true,
      contractor
    }
  } catch (error) {
    console.error('시공업체 정보 조회 오류:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : '정보 조회 중 오류가 발생했습니다'
    }
  }
}

// 업체 등록 여부 확인 액션
export async function checkContractorExistsAction() {
  try {
    // 1. 인증 확인
    const { userId } = auth()
    if (!userId) {
      return {
        success: false,
        exists: false,
        error: '로그인이 필요합니다'
      }
    }

    // 2. 등록 여부 확인
    const exists = await checkContractorExists(userId)

    return {
      success: true,
      exists
    }
  } catch (error) {
    console.error('업체 등록 여부 확인 오류:', error)
    return {
      success: false,
      exists: false,
      error: error instanceof Error ? error.message : '확인 중 오류가 발생했습니다'
    }
  }
}

// 업체 등록 후 리다이렉트가 포함된 액션
export async function registerContractorWithRedirectAction(data: ContractorInput) {
  const result = await registerContractorAction(data)
  
  if (result.success) {
    redirect('/contractor-profile')
  }
  
  return result
}

// 업체 정보 수정 후 리다이렉트가 포함된 액션
export async function updateContractorWithRedirectAction(data: Partial<ContractorInput>) {
  const result = await updateContractorAction(data)
  
  if (result.success) {
    redirect('/contractor-profile')
  }
  
  return result
}
