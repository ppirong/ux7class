"use server"

import { z } from "zod"
import { revalidatePath } from "next/cache"
import {
  getUxEvaluationStoryById,
  incrementUxEvaluationStoryViewCount,
} from "@/db/queries/ux-evaluation-stories"

const RecordUxStoryViewSchema = z.object({
  storyId: z.coerce.number().int().positive(),
})

export async function recordUxStoryViewAction(storyId: number): Promise<void> {
  const input = RecordUxStoryViewSchema.parse({ storyId })
  const story = await getUxEvaluationStoryById(input.storyId)
  if (!story) {
    return
  }

  await incrementUxEvaluationStoryViewCount(story.id)
  revalidatePath("/ux-evaluation-stories")
  revalidatePath(`/ux-evaluation-stories/${story.id}`)
  revalidatePath("/admin")
}
