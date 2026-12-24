import { db } from "@/db"
import { majorCategories, midCategories, uxGroups } from "@/db/schema"
import {
  countUxEvaluationStoriesByMajorCategoryId,
  countUxEvaluationStoriesByMidCategoryId,
} from "@/db/queries/ux-evaluation-stories"
import { and, asc, eq, sql } from "drizzle-orm"
import { DEFAULT_CATEGORY_SEEDS } from "@/lib/ux-class-defaults"

export async function ensureDefaultCategories(): Promise<void> {
  const existing = await db
    .select({ id: majorCategories.id })
    .from(majorCategories)
    .limit(1)

  if (existing.length > 0) {
    return
  }

  for (const [index, seed] of DEFAULT_CATEGORY_SEEDS.entries()) {
    const [created] = await db
      .insert(majorCategories)
      .values({
        name: seed.name,
        sortOrder: index,
      })
      .returning()

    if (!created) {
      continue
    }

    if (seed.midCategories.length === 0) {
      continue
    }

    await db.insert(midCategories).values(
      seed.midCategories.map((name, midIndex) => ({
        majorCategoryId: created.id,
        name,
        sortOrder: midIndex,
      }))
    )
  }
}

export async function getCategoryTreeForAdmin() {
  await ensureDefaultCategories()
  const [majors, mids, counts] = await Promise.all([
    getMajorCategories(),
    getMidCategories(),
    getGroupCountsByMajorCategory(),
  ])

  const countMap = new Map<number, number>()
  for (const row of counts) {
    countMap.set(row.majorCategoryId, row.groupCount)
  }

  return majors.map((major) => ({
    major,
    midCategories: mids.filter((mid) => mid.majorCategoryId === major.id),
    groupCount: countMap.get(major.id) ?? 0,
  }))
}

export async function getHomepageCategoryTree(): Promise<
  Array<{
    id: number
    name: string
    midCategories: Array<{
      id: number
      majorCategoryId: number
      name: string
    }>
  }>
> {
  const [majors, mids] = await Promise.all([
    getMajorCategories(),
    getMidCategories(),
  ])

  if (majors.length === 0) {
    await ensureDefaultCategories()
    const [seededMajors, seededMids] = await Promise.all([
      getMajorCategories(),
      getMidCategories(),
    ])
    return seededMajors.map((major) => ({
      id: major.id,
      name: major.name,
      midCategories: seededMids
        .filter((mid) => mid.majorCategoryId === major.id)
        .map((mid) => ({
          id: mid.id,
          majorCategoryId: mid.majorCategoryId,
          name: mid.name,
        })),
    }))
  }

  return majors.map((major) => ({
    id: major.id,
    name: major.name,
    midCategories: mids
      .filter((mid) => mid.majorCategoryId === major.id)
      .map((mid) => ({
        id: mid.id,
        majorCategoryId: mid.majorCategoryId,
        name: mid.name,
      })),
  }))
}

export async function getMajorCategories() {
  return db
    .select()
    .from(majorCategories)
    .orderBy(asc(majorCategories.sortOrder), asc(majorCategories.name))
}

export async function getMidCategories() {
  return db
    .select()
    .from(midCategories)
    .orderBy(asc(midCategories.sortOrder), asc(midCategories.name))
}

export async function getMajorCategoryById(id: number) {
  const rows = await db
    .select()
    .from(majorCategories)
    .where(eq(majorCategories.id, id))
    .limit(1)

  return rows[0] ?? null
}

export async function getMidCategoryById(id: number) {
  const rows = await db
    .select()
    .from(midCategories)
    .where(eq(midCategories.id, id))
    .limit(1)

  return rows[0] ?? null
}

export async function getMidCategoriesByMajorId(majorCategoryId: number) {
  return db
    .select()
    .from(midCategories)
    .where(eq(midCategories.majorCategoryId, majorCategoryId))
    .orderBy(asc(midCategories.sortOrder), asc(midCategories.name))
}

export async function getGroupCountsByMajorCategory() {
  return db
    .select({
      majorCategoryId: uxGroups.majorCategoryId,
      groupCount: sql<number>`count(*)`.mapWith(Number),
    })
    .from(uxGroups)
    .groupBy(uxGroups.majorCategoryId)
}

export async function createMajorCategory(name: string) {
  const existing = await getMajorCategories()
  const [created] = await db
    .insert(majorCategories)
    .values({
      name,
      sortOrder: existing.length,
    })
    .returning()

  return created ?? null
}

export async function updateMajorCategory(id: number, name: string) {
  const [updated] = await db
    .update(majorCategories)
    .set({
      name,
      updatedAt: new Date(),
    })
    .where(eq(majorCategories.id, id))
    .returning()

  return updated ?? null
}

export async function deleteMajorCategory(id: number) {
  const used = await db
    .select({ id: uxGroups.id })
    .from(uxGroups)
    .where(eq(uxGroups.majorCategoryId, id))
    .limit(1)

  if (used.length > 0) {
    throw new Error("이 대 카테고리를 사용하는 그룹이 있어 삭제할 수 없습니다.")
  }

  const usedByStories = await countUxEvaluationStoriesByMajorCategoryId(id)
  if (usedByStories > 0) {
    throw new Error("이 대 카테고리를 사용하는 UX 평가 스토리가 있어 삭제할 수 없습니다.")
  }

  await db.delete(midCategories).where(eq(midCategories.majorCategoryId, id))
  const [deleted] = await db
    .delete(majorCategories)
    .where(eq(majorCategories.id, id))
    .returning()

  return deleted ?? null
}

export async function createMidCategory(majorCategoryId: number, name: string) {
  const existing = await getMidCategoriesByMajorId(majorCategoryId)
  const duplicate = existing.find((item) => item.name === name)
  if (duplicate) {
    throw new Error("같은 이름의 중 카테고리가 이미 있습니다.")
  }

  const [created] = await db
    .insert(midCategories)
    .values({
      majorCategoryId,
      name,
      sortOrder: existing.length,
    })
    .returning()

  return created ?? null
}

export async function updateMidCategory(id: number, name: string) {
  const current = await getMidCategoryById(id)
  if (!current) {
    throw new Error("중 카테고리를 찾을 수 없습니다.")
  }

  const siblings = await getMidCategoriesByMajorId(current.majorCategoryId)
  const duplicate = siblings.find((item) => item.name === name && item.id !== id)
  if (duplicate) {
    throw new Error("같은 이름의 중 카테고리가 이미 있습니다.")
  }

  const [updated] = await db
    .update(midCategories)
    .set({
      name,
      updatedAt: new Date(),
    })
    .where(eq(midCategories.id, id))
    .returning()

  return updated ?? null
}

export async function deleteMidCategory(id: number) {
  const used = await db
    .select({ id: uxGroups.id })
    .from(uxGroups)
    .where(eq(uxGroups.midCategoryId, id))
    .limit(1)

  if (used.length > 0) {
    throw new Error("이 중 카테고리를 사용하는 그룹이 있어 삭제할 수 없습니다.")
  }

  const usedByStories = await countUxEvaluationStoriesByMidCategoryId(id)
  if (usedByStories > 0) {
    throw new Error("이 중 카테고리를 사용하는 UX 평가 스토리가 있어 삭제할 수 없습니다.")
  }

  const [deleted] = await db
    .delete(midCategories)
    .where(eq(midCategories.id, id))
    .returning()

  return deleted ?? null
}

export async function findMajorCategoryByName(name: string) {
  const rows = await db
    .select()
    .from(majorCategories)
    .where(eq(majorCategories.name, name))
    .limit(1)

  return rows[0] ?? null
}

export async function findMidCategoryByName(majorCategoryId: number, name: string) {
  const rows = await db
    .select()
    .from(midCategories)
    .where(
      and(
        eq(midCategories.majorCategoryId, majorCategoryId),
        eq(midCategories.name, name)
      )
    )
    .limit(1)

  return rows[0] ?? null
}
