import { db } from "@/db"
import { majorCategories, midCategories, uxCompanies, uxGroups } from "@/db/schema"
import { getUxCompanyDetailReportsByCompanyIds } from "@/db/queries/ux-company-detail-reports"
import { and, asc, count, desc, eq, isNotNull, or, sql, type SQL } from "drizzle-orm"
import type { CompanySortValue } from "@/lib/ux-class-defaults"

export interface HomepageUxCompanyFilters {
  majorCategoryId?: number
  midCategoryId?: number
}

export interface HomepageUxCompanySource {
  id: number
  uxClass: number | null
  name: string
  createdAt: Date
  updatedAt: Date
  viewCount: number
  downloadCount: number
  downloadPrice: number
  improvementDownloadPrice: number
  uxSummaryFileName: string | null
  uxDetailFileName: string | null
  uxImprovementFileName: string | null
  hasSummaryFile: boolean
  hasDetailFile: boolean
  hasImprovementFile: boolean
  detailReports: Array<{
    id: number
    reportName: string
    fileName: string | null
  }>
  majorCategoryId: number
  midCategoryId: number | null
  majorCategoryName: string
  midCategoryName: string | null
}

export interface HomepageUxCompanyDetailSource {
  id: number
  name: string
  uxClass: number | null
  createdAt: Date
  updatedAt: Date
  viewCount: number
  downloadCount: number
  downloadPrice: number
  improvementDownloadPrice: number
  uxSummaryFileUrl: string | null
  uxSummaryFileName: string | null
  uxDetailFileUrl: string | null
  uxDetailFileName: string | null
  uxImprovementFileUrl: string | null
  uxImprovementFileName: string | null
}

export interface UpsertUxCompanyInput {
  groupId: number
  uxClass: number | null
  name: string
  ecommerceHomeUrl: string
  signupUrl: string
  loginId: string
  loginPassword: string
  uxSummaryFileUrl: string | null
  uxSummaryFileName: string | null
  uxDetailFileUrl: string | null
  uxDetailFileName: string | null
  uxImprovementFileUrl: string | null
  uxImprovementFileName: string | null
  downloadPrice: number
  improvementDownloadPrice: number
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
      uxImprovementFileUrl: input.uxImprovementFileUrl,
      uxImprovementFileName: input.uxImprovementFileName,
      downloadPrice: input.downloadPrice,
      improvementDownloadPrice: input.improvementDownloadPrice,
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
      uxImprovementFileUrl: input.uxImprovementFileUrl,
      uxImprovementFileName: input.uxImprovementFileName,
      downloadPrice: input.downloadPrice,
      improvementDownloadPrice: input.improvementDownloadPrice,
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

function getHomepageUxCompanyOrderBy(sort: CompanySortValue) {
  const displayDateExpr = sql`CASE WHEN ${uxCompanies.updatedAt} > ${uxCompanies.createdAt} THEN ${uxCompanies.updatedAt} ELSE ${uxCompanies.createdAt} END`
  return sort === "name"
    ? asc(uxCompanies.name)
    : sort === "uxClass"
      ? desc(uxCompanies.uxClass)
      : sort === "viewCount"
        ? desc(uxCompanies.viewCount)
        : sort === "downloadCount"
          ? desc(uxCompanies.downloadCount)
          : desc(displayDateExpr)
}

function getHomepageUxCompanyFilter() {
  return and(
    eq(uxCompanies.showOnHomepage, true),
    isNotNull(uxCompanies.uxSummaryFileUrl),
    isNotNull(uxCompanies.uxDetailFileUrl)
  )
}

function getHomepageUxCompanyQueryFilter(filters?: HomepageUxCompanyFilters): SQL | undefined {
  const conditions: SQL[] = []
  const homepageFilter = getHomepageUxCompanyFilter()
  if (homepageFilter) {
    conditions.push(homepageFilter)
  }
  if (filters?.majorCategoryId) {
    conditions.push(eq(uxGroups.majorCategoryId, filters.majorCategoryId))
  }
  if (filters?.midCategoryId) {
    conditions.push(eq(uxGroups.midCategoryId, filters.midCategoryId))
  }
  return and(...conditions)
}

export async function getHomepageUxCompanies(
  sort: CompanySortValue,
  filters?: HomepageUxCompanyFilters
): Promise<HomepageUxCompanySource[]> {
  const rows = await db
    .select({
      id: uxCompanies.id,
      uxClass: uxCompanies.uxClass,
      name: uxCompanies.name,
      createdAt: uxCompanies.createdAt,
      updatedAt: uxCompanies.updatedAt,
      viewCount: uxCompanies.viewCount,
      downloadCount: uxCompanies.downloadCount,
      downloadPrice: uxCompanies.downloadPrice,
      improvementDownloadPrice: uxCompanies.improvementDownloadPrice,
      uxSummaryFileName: uxCompanies.uxSummaryFileName,
      uxDetailFileName: uxCompanies.uxDetailFileName,
      uxImprovementFileName: uxCompanies.uxImprovementFileName,
      hasSummaryFile: sql<boolean>`${uxCompanies.uxSummaryFileUrl} is not null`.mapWith(
        Boolean
      ),
      hasDetailFile: sql<boolean>`${uxCompanies.uxDetailFileUrl} is not null`.mapWith(
        Boolean
      ),
      hasImprovementFile:
        sql<boolean>`${uxCompanies.uxImprovementFileUrl} is not null`.mapWith(Boolean),
      majorCategoryId: uxGroups.majorCategoryId,
      midCategoryId: uxGroups.midCategoryId,
      majorCategoryName: majorCategories.name,
      midCategoryName: midCategories.name,
    })
    .from(uxCompanies)
    .innerJoin(uxGroups, eq(uxCompanies.groupId, uxGroups.id))
    .innerJoin(majorCategories, eq(uxGroups.majorCategoryId, majorCategories.id))
    .leftJoin(midCategories, eq(uxGroups.midCategoryId, midCategories.id))
    .where(getHomepageUxCompanyQueryFilter(filters))
    .orderBy(getHomepageUxCompanyOrderBy(sort), desc(uxCompanies.id))

  const detailReports = await getUxCompanyDetailReportsByCompanyIds(rows.map((row) => row.id))
  const reportsByCompanyId = new Map<number, HomepageUxCompanySource["detailReports"]>()
  for (const report of detailReports) {
    const current = reportsByCompanyId.get(report.companyId) ?? []
    current.push({
      id: report.id,
      reportName: report.reportName,
      fileName: report.fileName,
    })
    reportsByCompanyId.set(report.companyId, current)
  }

  return rows.map((row) => ({
    ...row,
    detailReports: reportsByCompanyId.get(row.id) ?? [],
  }))
}

export async function getHomepageUxCompanyCount(): Promise<number> {
  const rows = await db
    .select({ value: count() })
    .from(uxCompanies)
    .where(getHomepageUxCompanyFilter())

  return rows[0]?.value ?? 0
}

export async function getHomepageUxCompanyById(
  id: number
): Promise<HomepageUxCompanyDetailSource | null> {
  const rows = await db
    .select({
      id: uxCompanies.id,
      name: uxCompanies.name,
      uxClass: uxCompanies.uxClass,
      createdAt: uxCompanies.createdAt,
      updatedAt: uxCompanies.updatedAt,
      viewCount: uxCompanies.viewCount,
      downloadCount: uxCompanies.downloadCount,
      downloadPrice: uxCompanies.downloadPrice,
      improvementDownloadPrice: uxCompanies.improvementDownloadPrice,
      uxSummaryFileUrl: uxCompanies.uxSummaryFileUrl,
      uxSummaryFileName: uxCompanies.uxSummaryFileName,
      uxDetailFileUrl: uxCompanies.uxDetailFileUrl,
      uxDetailFileName: uxCompanies.uxDetailFileName,
      uxImprovementFileUrl: uxCompanies.uxImprovementFileUrl,
      uxImprovementFileName: uxCompanies.uxImprovementFileName,
    })
    .from(uxCompanies)
    .where(and(eq(uxCompanies.id, id), getHomepageUxCompanyFilter()))
    .limit(1)

  return rows[0] ?? null
}

export async function getHomepageUxReportNavigation(
  currentCompanyId: number,
  sort: CompanySortValue
) {
  const reportList = await db
    .select({
      id: uxCompanies.id,
      name: uxCompanies.name,
    })
    .from(uxCompanies)
    .where(getHomepageUxCompanyFilter())
    .orderBy(getHomepageUxCompanyOrderBy(sort), desc(uxCompanies.id))

  if (reportList.length === 0) {
    return {
      prevReport: null,
      nextReport: null,
      totalCount: 0,
      currentIndex: -1,
    }
  }

  const currentIndex = reportList.findIndex((report) => report.id === currentCompanyId)

  if (currentIndex === -1) {
    return {
      prevReport: null,
      nextReport: null,
      totalCount: reportList.length,
      currentIndex: -1,
    }
  }

  const prevReport = currentIndex > 0 ? reportList[currentIndex - 1] ?? null : null
  const nextReport =
    currentIndex < reportList.length - 1 ? reportList[currentIndex + 1] ?? null : null

  return {
    prevReport,
    nextReport,
    totalCount: reportList.length,
    currentIndex: currentIndex + 1,
  }
}

export async function getUxReportUploadCount(): Promise<number> {
  const rows = await db
    .select({ value: count() })
    .from(uxCompanies)
    .where(
      and(
        isNotNull(uxCompanies.uxSummaryFileUrl),
        isNotNull(uxCompanies.uxDetailFileUrl)
      )
    )

  return rows[0]?.value ?? 0
}

export async function getUxReportDownloadCount(): Promise<number> {
  const rows = await db
    .select({
      value: sql<number>`coalesce(sum(${uxCompanies.downloadCount}), 0)`.mapWith(Number),
    })
    .from(uxCompanies)

  return rows[0]?.value ?? 0
}

export async function updateUxCompanyReportFiles(
  id: number,
  files: {
    uxSummaryFileUrl?: string | null
    uxSummaryFileName?: string | null
    uxDetailFileUrl?: string | null
    uxDetailFileName?: string | null
    uxImprovementFileUrl?: string | null
    uxImprovementFileName?: string | null
  }
) {
  const [updated] = await db
    .update(uxCompanies)
    .set({
      ...files,
      updatedAt: new Date(),
    })
    .where(eq(uxCompanies.id, id))
    .returning()

  return updated ?? null
}

export async function getUxCompanyByFileUrl(fileUrl: string) {
  const rows = await db
    .select()
    .from(uxCompanies)
    .where(
      or(
        eq(uxCompanies.uxSummaryFileUrl, fileUrl),
        eq(uxCompanies.uxDetailFileUrl, fileUrl),
        eq(uxCompanies.uxImprovementFileUrl, fileUrl)
      )
    )
    .limit(1)

  return rows[0] ?? null
}

export async function incrementUxCompanyViewCount(id: number): Promise<void> {
  await db
    .update(uxCompanies)
    .set({
      viewCount: sql`${uxCompanies.viewCount} + 1`,
    })
    .where(eq(uxCompanies.id, id))
}

export async function incrementUxCompanyDownloadCount(
  id: number,
  reportKind: "summary" | "detail" | "improvement"
): Promise<void> {
  if (reportKind === "summary") {
    await db
      .update(uxCompanies)
      .set({
        downloadCount: sql`${uxCompanies.downloadCount} + 1`,
        summaryDownloadCount: sql`${uxCompanies.summaryDownloadCount} + 1`,
      })
      .where(eq(uxCompanies.id, id))
    return
  }

  if (reportKind === "detail") {
    await db
      .update(uxCompanies)
      .set({
        downloadCount: sql`${uxCompanies.downloadCount} + 1`,
        detailDownloadCount: sql`${uxCompanies.detailDownloadCount} + 1`,
      })
      .where(eq(uxCompanies.id, id))
    return
  }

  await db
    .update(uxCompanies)
    .set({
      downloadCount: sql`${uxCompanies.downloadCount} + 1`,
    })
    .where(eq(uxCompanies.id, id))
}
