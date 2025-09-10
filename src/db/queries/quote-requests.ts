import { db } from '@/db'
import { quoteRequests } from '@/db/schema'
import { eq, desc, and } from 'drizzle-orm'

export interface QuoteRequestData {
  requesterName: string
  requesterPhone: string
  requesterEmail?: string
  projectName: string
  siteLocation: string
  constructionPeriod: string
  constructionScope: string
  constructionVolume: string
  insulationMaterial?: string
  specialRequirements?: string
  clerkUserId?: string
}

export async function createQuoteRequest(data: QuoteRequestData) {
  const [quoteRequest] = await db
    .insert(quoteRequests)
    .values({
      ...data,
      createdAt: new Date(),
      updatedAt: new Date()
    })
    .returning()
  
  return quoteRequest
}

export async function getQuoteRequestsByUserId(userId: string) {
  return await db
    .select()
    .from(quoteRequests)
    .where(eq(quoteRequests.clerkUserId, userId))
    .orderBy(desc(quoteRequests.createdAt))
}

export async function getQuoteRequestById(id: string, userId?: string) {
  if (userId) {
    // 로그인한 사용자의 경우 본인의 요청만 조회
    const result = await db
      .select()
      .from(quoteRequests)
      .where(and(
        eq(quoteRequests.id, parseInt(id)),
        eq(quoteRequests.clerkUserId, userId)
      ))
      .limit(1)
    
    return result[0] || null
  } else {
    // 비회원의 경우 ID만으로 조회 (향후 보안 개선 필요)
    const result = await db
      .select()
      .from(quoteRequests)
      .where(eq(quoteRequests.id, parseInt(id)))
      .limit(1)
    
    return result[0] || null
  }
}

export async function updateQuoteRequest(
  id: string, 
  userId: string, 
  data: Partial<QuoteRequestData>
) {
  const [quoteRequest] = await db
    .update(quoteRequests)
    .set({
      ...data,
      updatedAt: new Date()
    })
    .where(and(
      eq(quoteRequests.id, parseInt(id)),
      eq(quoteRequests.clerkUserId, userId)
    ))
    .returning()
  
  return quoteRequest
}

export async function deleteQuoteRequest(id: string, userId: string) {
  await db
    .delete(quoteRequests)
    .where(and(
      eq(quoteRequests.id, parseInt(id)),
      eq(quoteRequests.clerkUserId, userId)
    ))
}

export async function getAllQuoteRequestsForAdmin() {
  return await db
    .select()
    .from(quoteRequests)
    .orderBy(desc(quoteRequests.createdAt))
}
