import { db } from "@/db"
import { uxMemberStoryPreferences } from "@/db/schema"
import { eq } from "drizzle-orm"
import type { StorySortValue } from "@/lib/ux-class-defaults"

export interface StoryPreferenceInput {
  clerkUserId: string
  majorCategoryId: number | null
  midCategoryId: number | null
  sort: StorySortValue
}

export async function getStoryPreferencesByUserId(clerkUserId: string) {
  const rows = await db
    .select({
      sort: uxMemberStoryPreferences.sort,
      majorCategoryId: uxMemberStoryPreferences.majorCategoryId,
      midCategoryId: uxMemberStoryPreferences.midCategoryId,
    })
    .from(uxMemberStoryPreferences)
    .where(eq(uxMemberStoryPreferences.clerkUserId, clerkUserId))
    .limit(1)

  return rows[0] ?? null
}

export async function upsertStoryPreferences(input: StoryPreferenceInput) {
  const existing = await getStoryPreferencesByUserId(input.clerkUserId)

  if (existing) {
    const [updated] = await db
      .update(uxMemberStoryPreferences)
      .set({
        majorCategoryId: input.majorCategoryId,
        midCategoryId: input.midCategoryId,
        sort: input.sort,
        updatedAt: new Date(),
      })
      .where(eq(uxMemberStoryPreferences.clerkUserId, input.clerkUserId))
      .returning()

    return updated ?? existing
  }

  const [created] = await db
    .insert(uxMemberStoryPreferences)
    .values({
      clerkUserId: input.clerkUserId,
      majorCategoryId: input.majorCategoryId,
      midCategoryId: input.midCategoryId,
      sort: input.sort,
    })
    .returning()

  return created ?? null
}
