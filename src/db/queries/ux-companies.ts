import { db } from "@/db"
import { uxCompanies } from "@/db/schema"
import { and, asc, desc, eq, isNotNull, sql } from "drizzle-orm"
import type { CompanySortValue } from "@/lib/ux-class-defaults"

export interface UpsertUxCompanyInput {
  groupId: number
  uxClass: number
  name: string
  ecommerceHomeUrl: string
  signupUrl: string
  loginId: string
  loginPassword: string
  uxSummaryFileUrl: string | null
  uxSummaryFileName: string | null
  uxDetailFileUrl: string | null
  uxDetailFileName: string | null
  downloadPrice: number
  isPublic: boolean
  showOnHomepage: boolean
}

export async function createUxCompany(input: UpsertUxCompanyInput) {
  const [created] = await db
    .insert(uxCompanies)
    .values({
      groupId: input.groupId,
      uxClass: input.uxClass,
      name: input.name,
      ecommerceHomeUrl: input.ecommerceHomeUrl,
      signupUrl: input.signupUrl,
      loginId: input.loginId,
      loginPassword: input.loginPassword,
      uxSummaryFileUrl: input.uxSummaryFileUrl,
      uxSummaryFileName: input.uxSummaryFileName,
      uxDetailFileUrl: input.uxDetailFileUrl,
      uxDetailFileName: input.uxDetailFileName,
      downloadPrice: input.downloadPrice,
      isPublic: input.isPublic,
      showOnHomepage: input.showOnHomepage,
    })
    .returning()

  return created ?? null
}

export async function updateUxCompany(id: number, input: UpsertUxCompanyInput) {
  const [updated] = await db
    .update(uxCompanies)
    .set({
      groupId: input.groupId,
      uxClass: input.uxClass,
      name: input.name,
      ecommerceHomeUrl: input.ecommerceHomeUrl,
      signupUrl: input.signupUrl,
      loginId: input.loginId,
      loginPassword: input.loginPassword,
      uxSummaryFileUrl: input.uxSummaryFileUrl,
      uxSummaryFileName: input.uxSummaryFileName,
      uxDetailFileUrl: input.uxDetailFileUrl,
      uxDetailFileName: input.uxDetailFileName,
      downloadPrice: input.downloadPrice,
      isPublic: input.isPublic,
      showOnHomepage: input.showOnHomepage,
      updatedAt: new Date(),
    })
    .where(eq(uxCompanies.id, id))
    .returning()

  return updated ?? null
}

export async function getUxCompanyById(id: number) {
  const rows = await db
    .select()
    .from(uxCompanies)
    .where(eq(uxCompanies.id, id))
    .limit(1)

  return rows[0] ?? null
}

export async function getUxCompanyByIdAndGroupId(id: number, groupId: number) {
  const rows = await db
    .select()
    .from(uxCompanies)
    .where(and(eq(uxCompanies.id, id), eq(uxCompanies.groupId, groupId)))
    .limit(1)

  return rows[0] ?? null
}

export async function getUxCompaniesByGroupId(
  groupId: number,
  sort: CompanySortValue
) {
  const orderBy =
    sort === "name"
      ? asc(uxCompanies.name)
      : sort === "uxClass"
        ? desc(uxCompanies.uxClass)
        : sort === "viewCount"
          ? desc(uxCompanies.viewCount)
          : sort === "downloadCount"
            ? desc(uxCompanies.downloadCount)
            : desc(uxCompanies.createdAt)

  return db
    .select()
    .from(uxCompanies)
    .where(eq(uxCompanies.groupId, groupId))
    .orderBy(orderBy)
}

export async function getHomepageUxCompanies(sort: CompanySortValue) {
  const displayDateExpr = sql`CASE WHEN ${uxCompanies.updatedAt} > ${uxCompanies.createdAt} THEN ${uxCompanies.updatedAt} ELSE ${uxCompanies.createdAt} END`
  const orderBy =
    sort === "name"
      ? asc(uxCompanies.name)
      : sort === "uxClass"
        ? desc(uxCompanies.uxClass)
        : sort === "viewCount"
          ? desc(uxCompanies.viewCount)
          : sort === "downloadCount"
            ? desc(uxCompanies.downloadCount)
            : desc(displayDateExpr)

  return db
    .select()
    .from(uxCompanies)
    .where(
      and(
        eq(uxCompanies.showOnHomepage, true),
        isNotNull(uxCompanies.uxSummaryFileUrl),
        isNotNull(uxCompanies.uxDetailFileUrl)
      )
    )
    .orderBy(orderBy)
}

export async function incrementUxCompanyViewCount(id: number) {
  const [updated] = await db
    .update(uxCompanies)
    .set({
      viewCount: sql`${uxCompanies.viewCount} + 1`,
    })
    .where(eq(uxCompanies.id, id))
    .returning()

  return updated ?? null
}

export async function incrementUxCompanyDownloadCount(id: number) {
  const [updated] = await db
    .update(uxCompanies)
    .set({
      downloadCount: sql`${uxCompanies.downloadCount} + 1`,
    })
    .where(eq(uxCompanies.id, id))
    .returning()

  return updated ?? null
}
