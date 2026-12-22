import { db } from "@/db"
import { uxMemberHomepagePreferences } from "@/db/schema"
import { eq } from "drizzle-orm"
import type { CompanySortValue } from "@/lib/ux-class-defaults"

export interface HomepagePreferenceInput {
  clerkUserId: string
  majorCategoryId: number | null
  midCategoryId: number | null
  sort: CompanySortValue
}

export async function getHomepagePreferencesByUserId(clerkUserId: string) {
  const rows = await db
    .select({
      sort: uxMemberHomepagePreferences.sort,
      majorCategoryId: uxMemberHomepagePreferences.majorCategoryId,
      midCategoryId: uxMemberHomepagePreferences.midCategoryId,
    })
    .from(uxMemberHomepagePreferences)
    .where(eq(uxMemberHomepagePreferences.clerkUserId, clerkUserId))
    .limit(1)

  return rows[0] ?? null
}

export async function upsertHomepagePreferences(input: HomepagePreferenceInput) {
  const existing = await getHomepagePreferencesByUserId(input.clerkUserId)

  if (existing) {
    const [updated] = await db
      .update(uxMemberHomepagePreferences)
      .set({
        majorCategoryId: input.majorCategoryId,
        midCategoryId: input.midCategoryId,
        sort: input.sort,
        updatedAt: new Date(),
      })
      .where(eq(uxMemberHomepagePreferences.clerkUserId, input.clerkUserId))
      .returning()

    return updated ?? existing
  }

  const [created] = await db
    .insert(uxMemberHomepagePreferences)
    .values({
      clerkUserId: input.clerkUserId,
      majorCategoryId: input.majorCategoryId,
      midCategoryId: input.midCategoryId,
      sort: input.sort,
    })
    .returning()

  return created ?? null
}
