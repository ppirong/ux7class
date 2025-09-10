import { getContractorByUserId } from '@/db/queries/contractors'

export async function checkUserType(userId: string) {
  if (!userId) {
    return { isContractor: false, contractor: null }
  }

  try {
    const contractor = await getContractorByUserId(userId)
    return { 
      isContractor: !!contractor, 
      contractor 
    }
  } catch (error) {
    console.error('사용자 타입 확인 실패:', error)
    return { isContractor: false, contractor: null }
  }
}

export async function isContractorUser(userId: string): Promise<boolean> {
  const { isContractor } = await checkUserType(userId)
  return isContractor
}
