import { db } from "@/db"
import { majorCategories, midCategories, uxCompanies, uxGroups } from "@/db/schema"
import { asc, desc, eq, gte, sql } from "drizzle-orm"
import type { GroupSortValue } from "@/lib/ux-class-defaults"
import type { GroupManagementSource } from "@/lib/admin-dto-mappers"

export interface CreateUxGroupInput {
  name: string
  majorCategoryId: number
  midCategoryId: number | null
}

export async function createUxGroup(input: CreateUxGroupInput) {
  const [created] = await db
    .insert(uxGroups)
    .values({
      name: input.name,
      majorCategoryId: input.majorCategoryId,
      midCategoryId: input.midCategoryId,
    })
    .returning()

  return created ?? null
}

export async function getUxGroupById(id: number) {
  const rows = await db
    .select({
      id: uxGroups.id,
      name: uxGroups.name,
      majorCategoryId: uxGroups.majorCategoryId,
      midCategoryId: uxGroups.midCategoryId,
      createdAt: uxGroups.createdAt,
      updatedAt: uxGroups.updatedAt,
      majorCategoryName: majorCategories.name,
      midCategoryName: midCategories.name,
    })
    .from(uxGroups)
    .innerJoin(majorCategories, eq(uxGroups.majorCategoryId, majorCategories.id))
    .leftJoin(midCategories, eq(uxGroups.midCategoryId, midCategories.id))
    .where(eq(uxGroups.id, id))
    .limit(1)

  return rows[0] ?? null
}

export async function getUxGroupsForAdmin(
  sort: GroupSortValue
): Promise<GroupManagementSource[]> {
  const companyCountExpr = sql<number>`count(${uxCompanies.id})`.mapWith(Number)

  const rows = await db
    .select({
      id: uxGroups.id,
      name: uxGroups.name,
      majorCategoryId: uxGroups.majorCategoryId,
      midCategoryId: uxGroups.midCategoryId,
      createdAt: uxGroups.createdAt,
      updatedAt: uxGroups.updatedAt,
      majorCategoryName: majorCategories.name,
      midCategoryName: midCategories.name,
      companyCount: companyCountExpr,
    })
    .from(uxGroups)
    .innerJoin(majorCategories, eq(uxGroups.majorCategoryId, majorCategories.id))
    .leftJoin(midCategories, eq(uxGroups.midCategoryId, midCategories.id))
    .leftJoin(uxCompanies, eq(uxCompanies.groupId, uxGroups.id))
    .groupBy(
      uxGroups.id,
      uxGroups.name,
      uxGroups.majorCategoryId,
      uxGroups.midCategoryId,
      uxGroups.createdAt,
      uxGroups.updatedAt,
      majorCategories.name,
      midCategories.name
    )
    .orderBy(
      sort === "name"
        ? asc(uxGroups.name)
        : sort === "companyCount"
          ? desc(companyCountExpr)
          : desc(uxGroups.createdAt)
    )

  const representativeRows = await db
    .select({
      groupId: uxCompanies.groupId,
      name: uxCompanies.name,
      downloadCount: uxCompanies.downloadCount,
    })
    .from(uxCompanies)
    .where(gte(uxCompanies.downloadCount, 10))
    .orderBy(desc(uxCompanies.downloadCount), asc(uxCompanies.name))

  const representativeMap = new Map<number, string[]>()
  for (const row of representativeRows) {
    const current = representativeMap.get(row.groupId) ?? []
    if (current.length < 3) {
      current.push(row.name)
      representativeMap.set(row.groupId, current)
    }
  }

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    majorCategoryId: row.majorCategoryId,
    midCategoryId: row.midCategoryId,
    majorCategoryName: row.majorCategoryName,
    midCategoryName: row.midCategoryName,
    companyCount: row.companyCount,
    representativeCompanies: representativeMap.get(row.id) ?? [],
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }))
}
