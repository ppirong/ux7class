import { db } from "@/db"
import {
  majorCategories,
  midCategories,
  uxEvaluationStories,
} from "@/db/schema"
import { and, asc, desc, eq, sql, type SQL } from "drizzle-orm"
import type { StorySortValue } from "@/lib/ux-class-defaults"

export interface UxEvaluationStoryFilters {
  majorCategoryId?: number | null
  midCategoryId?: number | null
}

export interface UxEvaluationStoryListSource {
  id: number
  title: string
  content: string
  majorCategoryId: number | null
  midCategoryId: number | null
  majorCategoryName: string | null
  midCategoryName: string | null
  viewCount: number
  createdAt: Date
  updatedAt: Date
}

export interface CreateUxEvaluationStoryInput {
  title: string
  content: string
  majorCategoryId: number | null
  midCategoryId: number | null
}

function getStoryOrderBy(sort: StorySortValue) {
  if (sort === "name") {
    return [asc(uxEvaluationStories.title), desc(uxEvaluationStories.id)] as const
  }
  if (sort === "viewCount") {
    return [desc(uxEvaluationStories.viewCount), desc(uxEvaluationStories.id)] as const
  }
  return [desc(uxEvaluationStories.createdAt), desc(uxEvaluationStories.id)] as const
}

function getStoryFilter(filters?: UxEvaluationStoryFilters): SQL | undefined {
  const conditions: SQL[] = []
  if (filters?.majorCategoryId) {
    conditions.push(eq(uxEvaluationStories.majorCategoryId, filters.majorCategoryId))
  }
  if (filters?.midCategoryId) {
    conditions.push(eq(uxEvaluationStories.midCategoryId, filters.midCategoryId))
  }
  if (conditions.length === 0) {
    return undefined
  }
  return and(...conditions)
}

const storyListSelect = {
  id: uxEvaluationStories.id,
  title: uxEvaluationStories.title,
  content: uxEvaluationStories.content,
  majorCategoryId: uxEvaluationStories.majorCategoryId,
  midCategoryId: uxEvaluationStories.midCategoryId,
  majorCategoryName: majorCategories.name,
  midCategoryName: midCategories.name,
  viewCount: uxEvaluationStories.viewCount,
  createdAt: uxEvaluationStories.createdAt,
  updatedAt: uxEvaluationStories.updatedAt,
}

export async function getUxEvaluationStories(
  sort: StorySortValue,
  filters?: UxEvaluationStoryFilters
): Promise<UxEvaluationStoryListSource[]> {
  const filter = getStoryFilter(filters)
  const query = db
    .select(storyListSelect)
    .from(uxEvaluationStories)
    .leftJoin(
      majorCategories,
      eq(uxEvaluationStories.majorCategoryId, majorCategories.id)
    )
    .leftJoin(midCategories, eq(uxEvaluationStories.midCategoryId, midCategories.id))
    .orderBy(...getStoryOrderBy(sort))

  if (filter) {
    return query.where(filter)
  }
  return query
}

export async function getUxEvaluationStoryById(
  id: number
): Promise<UxEvaluationStoryListSource | null> {
  const rows = await db
    .select(storyListSelect)
    .from(uxEvaluationStories)
    .leftJoin(
      majorCategories,
      eq(uxEvaluationStories.majorCategoryId, majorCategories.id)
    )
    .leftJoin(midCategories, eq(uxEvaluationStories.midCategoryId, midCategories.id))
    .where(eq(uxEvaluationStories.id, id))
    .limit(1)

  return rows[0] ?? null
}

export async function getUxEvaluationStoryNavigation(
  currentStoryId: number,
  sort: StorySortValue,
  filters?: UxEvaluationStoryFilters
) {
  const stories = await getUxEvaluationStories(sort, filters)
  const storyList = stories.map((story) => ({
    id: story.id,
    title: story.title,
  }))

  if (storyList.length === 0) {
    return {
      prevStory: null,
      nextStory: null,
      totalCount: 0,
      currentIndex: -1,
    }
  }

  const currentIndex = storyList.findIndex((story) => story.id === currentStoryId)
  if (currentIndex === -1) {
    return {
      prevStory: null,
      nextStory: null,
      totalCount: storyList.length,
      currentIndex: -1,
    }
  }

  return {
    prevStory: currentIndex > 0 ? storyList[currentIndex - 1] ?? null : null,
    nextStory:
      currentIndex < storyList.length - 1 ? storyList[currentIndex + 1] ?? null : null,
    totalCount: storyList.length,
    currentIndex: currentIndex + 1,
  }
}

export async function createUxEvaluationStory(input: CreateUxEvaluationStoryInput) {
  const [created] = await db
    .insert(uxEvaluationStories)
    .values({
      title: input.title,
      content: input.content,
      majorCategoryId: input.majorCategoryId,
      midCategoryId: input.midCategoryId,
    })
    .returning()

  return created ?? null
}

export async function updateUxEvaluationStory(
  id: number,
  input: CreateUxEvaluationStoryInput
) {
  const [updated] = await db
    .update(uxEvaluationStories)
    .set({
      title: input.title,
      content: input.content,
      majorCategoryId: input.majorCategoryId,
      midCategoryId: input.midCategoryId,
      updatedAt: new Date(),
    })
    .where(eq(uxEvaluationStories.id, id))
    .returning()

  return updated ?? null
}

export async function incrementUxEvaluationStoryViewCount(id: number): Promise<void> {
  await db
    .update(uxEvaluationStories)
    .set({
      viewCount: sql`${uxEvaluationStories.viewCount} + 1`,
    })
    .where(eq(uxEvaluationStories.id, id))
}

export async function countUxEvaluationStoriesByMajorCategoryId(
  majorCategoryId: number
): Promise<number> {
  const rows = await db
    .select({ id: uxEvaluationStories.id })
    .from(uxEvaluationStories)
    .where(eq(uxEvaluationStories.majorCategoryId, majorCategoryId))
    .limit(1)

  return rows.length
}

export async function countUxEvaluationStoriesByMidCategoryId(
  midCategoryId: number
): Promise<number> {
  const rows = await db
    .select({ id: uxEvaluationStories.id })
    .from(uxEvaluationStories)
    .where(eq(uxEvaluationStories.midCategoryId, midCategoryId))
    .limit(1)

  return rows.length
}
