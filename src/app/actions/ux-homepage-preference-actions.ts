"use server"

import { z } from "zod"
import { auth } from "@clerk/nextjs/server"
import { upsertHomepagePreferences } from "@/db/queries/ux-homepage-preferences"

const HomepagePreferenceSchema = z.object({
  majorCategoryId: z.number().int().positive().nullable(),
  midCategoryId: z.number().int().positive().nullable(),
  sort: z.enum(["createdAt", "name", "uxClass", "viewCount", "downloadCount"]),
})

export async function saveHomepagePreferencesAction(input: unknown): Promise<void> {
  const { userId } = await auth()
  if (!userId) {
    return
  }

  const parsed = HomepagePreferenceSchema.parse(input)
  const majorCategoryId = parsed.majorCategoryId
  const midCategoryId = majorCategoryId ? parsed.midCategoryId : null

  await upsertHomepagePreferences({
    clerkUserId: userId,
    majorCategoryId,
    midCategoryId,
    sort: parsed.sort,
  })
}
