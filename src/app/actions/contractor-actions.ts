'use server'

import { z } from 'zod'
import { auth, currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { 
  createContractor, 
  updateContractor, 
  getContractorByUserId,
  checkContractorExists 
} from '@/db/queries/contractors'
import { 
  saveConstructionRecords,
  getConstructionRecordsByContractorId,
  deleteConstructionRecord 
} from '@/db/queries/construction-records'


// 전화번호 정규화 함수
const normalizePhoneNumber = (phone: string): string => {
  // 숫자만 추출
  const digits = phone.replace(/\D/g, '');
  
  // 010으로 시작하는 11자리 숫자인 경우 하이픈 추가
  if (digits.length === 11 && digits.startsWith('010')) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
  }
  
  // 이미 올바른 형식인 경우 그대로 반환
  if (/^010-\d{4}-\d{4}$/.test(phone)) {
    return phone;
  }
  
  // 형식이 맞지 않는 경우 원본 반환 (유효성 검사에서 걸러짐)
  return phone;
};

// Contractor 등록/수정 스키마
const ContractorSchema = z.object({
  businessName: z.string().min(1, '사업자명은 필수입니다'),
  description: z.string().min(10, '설명은 최소 10자 이상이어야 합니다'),
  serviceDetails: z.string().optional(),
  experienceDetails: z.string().optional(),
  location: z.string().min(1, '지역은 필수입니다'),
  serviceRadius: z.number().min(1).max(500).optional(),
  phone: z.string()
    .transform(normalizePhoneNumber)
    .refine(
      (phone) => /^010-\d{4}-\d{4}$/.test(phone),
      '올바른 전화번호 형식이 아닙니다 (010-1234-5678)'
    ),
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
    console.log('🔐 registerContractorAction 시작')
    
    // 1. 인증 확인 - 여러 방법 시도
    const authResult = await auth()
    console.log('🔑 auth() 결과:', authResult)
    
    let userId = authResult?.userId
    console.log('👤 auth()에서 받은 userId:', userId)
    
    // auth()에서 userId가 없으면 currentUser() 시도
    if (!userId) {
      console.log('🔄 currentUser() 시도 중...')
      const user = await currentUser()
      console.log('👤 currentUser() 결과:', user)
      userId = user?.id || null
      console.log('👤 currentUser()에서 받은 userId:', userId)
    }
    
    if (!userId) {
      console.log('❌ 모든 방법으로 userId를 가져올 수 없음 - 인증 실패')
      throw new Error('로그인이 필요합니다')
    }

    // 2. 데이터 검증
    const validationResult = ContractorSchema.safeParse(data)
    if (!validationResult.success) {
      const flattenedErrors = validationResult.error.flatten()
      const errorMessages = Object.values(flattenedErrors.fieldErrors).flat().join(', ') || '유효하지 않은 입력입니다'
      throw new Error(`입력 정보를 확인해주세요: ${errorMessages}`)
    }
    const validatedData = validationResult.data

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
    console.log('🔐 updateContractorAction 시작')
    
    // 1. 인증 확인 - 여러 방법 시도
    const authResult = await auth()
    console.log('🔑 auth() 결과:', authResult)
    
    let userId = authResult?.userId
    console.log('👤 auth()에서 받은 userId:', userId)
    
    // auth()에서 userId가 없으면 currentUser() 시도
    if (!userId) {
      console.log('🔄 currentUser() 시도 중...')
      const user = await currentUser()
      console.log('👤 currentUser() 결과:', user)
      userId = user?.id || null
      console.log('👤 currentUser()에서 받은 userId:', userId)
    }
    
    if (!userId) {
      console.log('❌ 모든 방법으로 userId를 가져올 수 없음 - 인증 실패')
      return {
        success: false,
        error: '로그인이 필요합니다'
      }
    }

    console.log('📞 checkContractorExists 호출')
    // 2. 기존 업체 확인
    const exists = await checkContractorExists(userId)
    console.log('📄 업체 존재 여부:', exists)
    
    if (!exists) {
      console.log('❌ 등록된 업체 정보 없음')
      return {
        success: false,
        error: '등록된 시공업체 정보가 없습니다'
      }
    }

    console.log('✅ 데이터 검증 시작')
    // 3. 데이터 검증 (부분 검증)
    const validationResult = ContractorSchema.partial().safeParse(data)
    if (!validationResult.success) {
      const flattenedErrors = validationResult.error.flatten()
      const errorMessages = Object.values(flattenedErrors.fieldErrors).flat().join(', ') || '유효하지 않은 입력입니다'
      console.log('❌ 데이터 검증 실패:', errorMessages)
      return {
        success: false,
        error: `입력 정보를 확인해주세요: ${errorMessages}`
      }
    }
    const validatedData = validationResult.data
    console.log('📋 검증된 데이터:', validatedData)

    console.log('💾 업체 정보 수정 시작')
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
    
    console.log('✅ 업체 정보 수정 완료:', contractor)

    // 5. 성공 처리
    return {
      success: true,
      contractor,
      message: '시공업체 정보가 성공적으로 수정되었습니다'
    }
  } catch (error) {
    console.error('❌ 시공업체 정보 수정 오류:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : '수정 중 오류가 발생했습니다'
    }
  }
}

// 현재 사용자의 업체 정보 조회 액션
export async function getCurrentContractorAction() {
  try {
    console.log('🔐 getCurrentContractorAction 시작')
    
    // 1. 인증 확인 - 여러 방법 시도
    const authResult = await auth()
    console.log('🔑 auth() 결과:', authResult)
    
    let userId = authResult?.userId
    console.log('👤 auth()에서 받은 userId:', userId)
    
    // auth()에서 userId가 없으면 currentUser() 시도
    if (!userId) {
      console.log('🔄 currentUser() 시도 중...')
      const user = await currentUser()
      console.log('👤 currentUser() 결과:', user)
      userId = user?.id || null
      console.log('👤 currentUser()에서 받은 userId:', userId)
    }
    
    if (!userId) {
      console.log('❌ 모든 방법으로 userId를 가져올 수 없음')
      return {
        success: false,
        error: '로그인이 필요합니다'
      }
    }

    console.log('📞 getContractorByUserId 호출:', userId)
    // 2. 업체 정보 조회
    const contractor = await getContractorByUserId(userId)
    console.log('📄 contractor 조회 결과:', contractor)

    if (!contractor) {
      console.log('❌ contractor 정보 없음')
      return {
        success: false,
        error: '등록된 시공업체 정보가 없습니다'
      }
    }

    // 3. 성공 처리
    console.log('✅ contractor 정보 반환 성공')
    return {
      success: true,
      contractor
    }
  } catch (error) {
    console.error('❌ 시공업체 정보 조회 오류:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : '정보 조회 중 오류가 발생했습니다'
    }
  }
}

// 업체 등록 여부 확인 액션
export async function checkContractorExistsAction() {
  try {
    console.log('🔐 checkContractorExistsAction 시작')
    
    // 1. 인증 확인 - 여러 방법 시도
    const authResult = await auth()
    console.log('🔑 auth() 결과:', authResult)
    
    let userId = authResult?.userId
    console.log('👤 auth()에서 받은 userId:', userId)
    
    // auth()에서 userId가 없으면 currentUser() 시도
    if (!userId) {
      console.log('🔄 currentUser() 시도 중...')
      const user = await currentUser()
      console.log('👤 currentUser() 결과:', user)
      userId = user?.id || null
      console.log('👤 currentUser()에서 받은 userId:', userId)
    }
    
    if (!userId) {
      console.log('❌ 모든 방법으로 userId를 가져올 수 없음')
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

// userId를 매개변수로 받는 업체 정보 조회 액션
export async function getCurrentContractorActionWithUserId(clerkUserId: string) {
  try {
    console.log('🔐 getCurrentContractorActionWithUserId 시작, userId:', clerkUserId)
    
    if (!clerkUserId) {
      console.log('❌ clerkUserId가 없음')
      return {
        success: false,
        error: '사용자 ID가 필요합니다'
      }
    }

    console.log('📞 getContractorByUserId 호출:', clerkUserId)
    // 업체 정보 조회
    const contractor = await getContractorByUserId(clerkUserId)
    console.log('📄 contractor 조회 결과:', contractor)

    if (!contractor) {
      console.log('❌ contractor 정보 없음')
      return {
        success: false,
        error: '등록된 시공업체 정보가 없습니다'
      }
    }

    // 성공 처리
    console.log('✅ contractor 정보 반환 성공')
    return {
      success: true,
      contractor
    }
  } catch (error) {
    console.error('❌ 시공업체 정보 조회 오류:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : '정보 조회 중 오류가 발생했습니다'
    }
  }
}

// 시공실적 스키마
const ConstructionRecordSchema = z.object({
  constructionYear: z.number().min(1900).max(2100),
  siteName: z.string().min(1, '시공현장명은 필수입니다'),
  scope: z.string().min(1, '시공범위는 필수입니다'),
})

// 시공실적 저장 액션
export async function saveConstructionRecordsAction(records: Array<{
  constructionYear: number;
  siteName: string;
  scope: string;
}>) {
  try {
    console.log('🔐 saveConstructionRecordsAction 시작')
    
    // 1. 인증 확인
    const authResult = await auth()
    let userId = authResult?.userId
    
    if (!userId) {
      const user = await currentUser()
      userId = user?.id || null
    }
    
    if (!userId) {
      return {
        success: false,
        error: '로그인이 필요합니다'
      }
    }

    // 2. 업체 정보 확인
    const contractor = await getContractorByUserId(userId)
    if (!contractor) {
      return {
        success: false,
        error: '등록된 시공업체 정보가 없습니다'
      }
    }

    // 3. 데이터 검증
    const validationResults = records.map(record => ConstructionRecordSchema.safeParse(record))
    const invalidRecords = validationResults.filter(result => !result.success)
    
    if (invalidRecords.length > 0) {
      const errorMessages = invalidRecords.map(result => 
        result.success ? '' : result.error.issues.map(e => e.message).join(', ')
      ).filter(Boolean).join('; ')
      
      return {
        success: false,
        error: `입력 정보를 확인해주세요: ${errorMessages}`
      }
    }

    const validatedRecords = validationResults.map(result => 
      result.success ? result.data : null
    ).filter(Boolean) as Array<{
      constructionYear: number;
      siteName: string;
      scope: string;
    }>

    // 4. 시공실적 저장
    console.log('시공실적 저장 시작 - contractor:', contractor)
    console.log('시공실적 저장 시작 - contractor.id:', contractor.id, 'typeof:', typeof contractor.id)
    console.log('시공실적 저장 시작 - validatedRecords:', validatedRecords)
    
    // contractor.id가 정말로 number인지 재확인
    if (typeof contractor.id !== 'number') {
      console.error('❌ contractor.id가 number가 아닙니다!', contractor.id, typeof contractor.id)
      throw new Error(`contractor.id is not a number: ${contractor.id} (${typeof contractor.id})`)
    }
    
    const savedRecords = await saveConstructionRecords(contractor.id, validatedRecords)

    console.log('✅ 시공실적 저장 완료:', savedRecords)

    return {
      success: true,
      records: savedRecords,
      message: `총 ${savedRecords.length}개의 시공실적이 저장되었습니다`
    }
  } catch (error) {
    console.error('❌ 시공실적 저장 오류:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : '저장 중 오류가 발생했습니다'
    }
  }
}

// 시공실적 조회 액션
export async function getConstructionRecordsAction() {
  try {
    console.log('🔐 getConstructionRecordsAction 시작')
    
    // 1. 인증 확인
    const authResult = await auth()
    let userId = authResult?.userId
    
    if (!userId) {
      const user = await currentUser()
      userId = user?.id || null
    }
    
    if (!userId) {
      return {
        success: false,
        error: '로그인이 필요합니다'
      }
    }

    // 2. 업체 정보 확인
    const contractor = await getContractorByUserId(userId)
    if (!contractor) {
      return {
        success: false,
        error: '등록된 시공업체 정보가 없습니다'
      }
    }

    // 3. 시공실적 조회
    const records = await getConstructionRecordsByContractorId(contractor.id)

    console.log('✅ 시공실적 조회 완료:', records)

    return {
      success: true,
      records
    }
  } catch (error) {
    console.error('❌ 시공실적 조회 오류:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : '조회 중 오류가 발생했습니다'
    }
  }
}

// 시공실적 개별 삭제 액션
export async function deleteConstructionRecordAction(recordId: number) {
  try {
    console.log('🔐 deleteConstructionRecordAction 시작', recordId)
    
    // 1. 인증 확인
    const authResult = await auth()
    let userId = authResult?.userId
    
    if (!userId) {
      const user = await currentUser()
      userId = user?.id || null
    }
    
    if (!userId) {
      return {
        success: false,
        error: '로그인이 필요합니다'
      }
    }

    // 2. 업체 정보 확인
    const contractor = await getContractorByUserId(userId)
    if (!contractor) {
      return {
        success: false,
        error: '등록된 시공업체 정보가 없습니다'
      }
    }

    // 3. 시공실적 삭제
    await deleteConstructionRecord(recordId, contractor.id)
    console.log('✅ 시공실적 삭제 완료:', recordId)

    return {
      success: true,
      message: '시공실적이 삭제되었습니다'
    }
  } catch (error) {
    console.error('❌ 시공실적 삭제 오류:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : '삭제 중 오류가 발생했습니다'
    }
  }
}
