"use server"

import { z } from "zod"
import { auth } from "@clerk/nextjs/server"
import { upsertStoryPreferences } from "@/db/queries/ux-story-preferences"

const StoryPreferenceSchema = z.object({
  majorCategoryId: z.number().int().positive().nullable(),
  midCategoryId: z.number().int().positive().nullable(),
  sort: z.enum(["createdAt", "name", "viewCount"]),
})

export async function saveStoryPreferencesAction(input: unknown): Promise<void> {
  const { userId } = await auth()
  if (!userId) {
    return
  }

  const parsed = StoryPreferenceSchema.parse(input)
  const majorCategoryId = parsed.majorCategoryId
  const midCategoryId = majorCategoryId ? parsed.midCategoryId : null

  await upsertStoryPreferences({
    clerkUserId: userId,
    majorCategoryId,
    midCategoryId,
    sort: parsed.sort,
  })
}
