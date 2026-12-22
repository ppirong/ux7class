import { db } from "@/db"
import { uxMemberCompanyVisits } from "@/db/schema"
import { eq, sql } from "drizzle-orm"

export async function getMemberCompanyVisitCountsByUserId(
  clerkUserId: string
): Promise<Record<number, number>> {
  const rows = await db
    .select({
      companyId: uxMemberCompanyVisits.companyId,
      visitCount: uxMemberCompanyVisits.visitCount,
    })
    .from(uxMemberCompanyVisits)
    .where(eq(uxMemberCompanyVisits.clerkUserId, clerkUserId))

  const visitCounts: Record<number, number> = {}
  for (const row of rows) {
    visitCounts[row.companyId] = row.visitCount
  }
  return visitCounts
}

export async function incrementMemberCompanyVisit(
  clerkUserId: string,
  companyId: number
) {
  const [row] = await db
    .insert(uxMemberCompanyVisits)
    .values({
      clerkUserId,
      companyId,
      visitCount: 1,
    })
    .onConflictDoUpdate({
      target: [
        uxMemberCompanyVisits.clerkUserId,
        uxMemberCompanyVisits.companyId,
      ],
      set: {
        visitCount: sql`${uxMemberCompanyVisits.visitCount} + 1`,
        lastVisitedAt: new Date(),
        updatedAt: new Date(),
      },
    })
    .returning()

  return row ?? null
}
