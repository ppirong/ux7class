import { db } from '@/db'
import { constructionRecords } from '@/db/schema'
import { eq, and, asc, desc } from 'drizzle-orm'

export interface ConstructionRecord {
  id?: number
  contractorId: number
  constructionYear: number
  siteName: string
  scope: string
  displayOrder?: number
}

export async function getConstructionRecordsByContractorId(contractorId: number) {
  const numericContractorId = typeof contractorId === 'string' ? parseInt(contractorId, 10) : contractorId
  
  if (isNaN(numericContractorId)) {
    throw new Error(`Invalid contractor ID: ${contractorId}`)
  }
  
  return await db
    .select()
    .from(constructionRecords)
    .where(eq(constructionRecords.contractorId, numericContractorId))
    .orderBy(desc(constructionRecords.constructionYear), asc(constructionRecords.displayOrder))
}

export async function createConstructionRecord(data: ConstructionRecord) {
  const numericContractorId = typeof data.contractorId === 'string' ? parseInt(data.contractorId, 10) : data.contractorId
  
  if (isNaN(numericContractorId)) {
    throw new Error(`Invalid contractor ID: ${data.contractorId}`)
  }
  
  const [record] = await db
    .insert(constructionRecords)
    .values({
      contractorId: numericContractorId,
      constructionYear: data.constructionYear,
      siteName: data.siteName,
      scope: data.scope,
      displayOrder: data.displayOrder || 0,
      createdAt: new Date(),
      updatedAt: new Date()
    })
    .returning()
  
  return record
}

export async function updateConstructionRecord(id: number, contractorId: number, data: Partial<ConstructionRecord>) {
  const numericId = typeof id === 'string' ? parseInt(id, 10) : id
  const numericContractorId = typeof contractorId === 'string' ? parseInt(contractorId, 10) : contractorId
  
  if (isNaN(numericId) || isNaN(numericContractorId)) {
    throw new Error(`Invalid ID parameters: id=${id}, contractorId=${contractorId}`)
  }
  
  const [record] = await db
    .update(constructionRecords)
    .set({
      ...data,
      updatedAt: new Date()
    })
    .where(and(
      eq(constructionRecords.id, numericId),
      eq(constructionRecords.contractorId, numericContractorId)
    ))
    .returning()
  
  return record
}

export async function deleteConstructionRecord(id: number, contractorId: number) {
  const numericId = typeof id === 'string' ? parseInt(id, 10) : id
  const numericContractorId = typeof contractorId === 'string' ? parseInt(contractorId, 10) : contractorId
  
  if (isNaN(numericId) || isNaN(numericContractorId)) {
    throw new Error(`Invalid ID parameters: id=${id}, contractorId=${contractorId}`)
  }
  
  await db
    .delete(constructionRecords)
    .where(and(
      eq(constructionRecords.id, numericId),
      eq(constructionRecords.contractorId, numericContractorId)
    ))
}

export async function saveConstructionRecords(contractorId: number | string, records: Omit<ConstructionRecord, 'id' | 'contractorId'>[]) {
  try {
    console.log('saveConstructionRecords 시작 - contractorId:', contractorId, 'typeof:', typeof contractorId)
    console.log('저장할 레코드 수:', records.length)
    
    // contractorId를 안전하게 number로 변환
    let numericContractorId: number;
    
    if (typeof contractorId === 'string') {
      numericContractorId = parseInt(contractorId, 10);
      if (isNaN(numericContractorId)) {
        throw new Error(`Invalid contractor ID - cannot convert to number: ${contractorId}`)
      }
    } else if (typeof contractorId === 'number') {
      numericContractorId = contractorId;
    } else {
      throw new Error(`Invalid contractor ID type: ${typeof contractorId}, value: ${contractorId}`)
    }
    
    console.log('변환된 contractorId:', numericContractorId, 'typeof:', typeof numericContractorId)
    
    // contractor 존재 여부 확인
    const { contractors } = await import('@/db/schema')
    const contractorExists = await db
      .select({ id: contractors.id })
      .from(contractors)
      .where(eq(contractors.id, numericContractorId))
      .limit(1)
    
    if (contractorExists.length === 0) {
      throw new Error(`Contractor with ID ${numericContractorId} does not exist`)
    }
    
    console.log('Contractor 존재 확인됨:', contractorExists[0])

    // 기존 레코드들을 모두 삭제
    console.log('기존 시공실적 삭제 시작... contractorId:', numericContractorId, 'typeof:', typeof numericContractorId)
    
    // 기존 레코드 조회해서 확인
    const existingRecords = await db
      .select()
      .from(constructionRecords)
      .where(eq(constructionRecords.contractorId, numericContractorId))
    
    console.log(`삭제 대상 기존 레코드 수: ${existingRecords.length}`)
    
    try {
      const deleteResult = await db
        .delete(constructionRecords)
        .where(eq(constructionRecords.contractorId, numericContractorId))
        .returning({ deletedId: constructionRecords.id })
      
      console.log('기존 시공실적 삭제 완료, 삭제된 레코드 수:', deleteResult.length)
    } catch (deleteError) {
      console.error('삭제 중 오류 발생:', deleteError)
      console.error('삭제 시도한 contractorId:', numericContractorId, 'typeof:', typeof numericContractorId)
      throw new Error(`Failed to delete existing records: ${deleteError}`)
    }

    // 새로운 레코드들을 삽입
    if (records.length > 0) {
      console.log('새로운 시공실적 삽입 시작...')
      const recordsToInsert = records.map((record, index) => ({
        contractorId: numericContractorId,
        constructionYear: record.constructionYear,
        siteName: record.siteName,
        scope: record.scope,
        displayOrder: index,
        createdAt: new Date(),
        updatedAt: new Date()
      }))

      try {
        const insertResult = await db
          .insert(constructionRecords)
          .values(recordsToInsert)
          .returning()
        
        console.log('새로운 시공실적 삽입 완료:', insertResult.length)
        return insertResult
      } catch (insertError) {
        console.error('삽입 중 오류 발생:', insertError)
        throw new Error(`Failed to insert new records: ${insertError}`)
      }
    }
    
    console.log('저장할 레코드가 없어 빈 배열 반환')
    return []
  } catch (error) {
    console.error('saveConstructionRecords 오류:', error)
    throw error
  }
}
