import { db } from "@/db"
import { uxCompanyDetailReports } from "@/db/schema"
import { and, asc, eq, inArray } from "drizzle-orm"

export interface UpsertUxCompanyDetailReportInput {
  reportName: string
  fileUrl: string
  fileName: string | null
  fileSize: number | null
  sortOrder: number
}

export async function getUxCompanyDetailReportsByCompanyId(companyId: number) {
  return db
    .select()
    .from(uxCompanyDetailReports)
    .where(eq(uxCompanyDetailReports.companyId, companyId))
    .orderBy(asc(uxCompanyDetailReports.sortOrder), asc(uxCompanyDetailReports.id))
}

export async function getUxCompanyDetailReportsByCompanyIds(companyIds: number[]) {
  if (companyIds.length === 0) {
    return []
  }

  return db
    .select()
    .from(uxCompanyDetailReports)
    .where(inArray(uxCompanyDetailReports.companyId, companyIds))
    .orderBy(
      asc(uxCompanyDetailReports.companyId),
      asc(uxCompanyDetailReports.sortOrder),
      asc(uxCompanyDetailReports.id)
    )
}

export async function getUxCompanyDetailReportByIdAndCompanyId(
  id: number,
  companyId: number
) {
  const rows = await db
    .select()
    .from(uxCompanyDetailReports)
    .where(
      and(
        eq(uxCompanyDetailReports.id, id),
        eq(uxCompanyDetailReports.companyId, companyId)
      )
    )
    .limit(1)

  return rows[0] ?? null
}

export async function getUxCompanyDetailReportByFileUrl(fileUrl: string) {
  const rows = await db
    .select()
    .from(uxCompanyDetailReports)
    .where(eq(uxCompanyDetailReports.fileUrl, fileUrl))
    .limit(1)

  return rows[0] ?? null
}

export async function createUxCompanyDetailReport(
  companyId: number,
  input: UpsertUxCompanyDetailReportInput
) {
  const [created] = await db
    .insert(uxCompanyDetailReports)
    .values({
      companyId,
      reportName: input.reportName,
      fileUrl: input.fileUrl,
      fileName: input.fileName,
      fileSize: input.fileSize,
      sortOrder: input.sortOrder,
    })
    .returning()

  return created ?? null
}

export async function deleteUxCompanyDetailReport(id: number, companyId: number) {
  const [deleted] = await db
    .delete(uxCompanyDetailReports)
    .where(
      and(
        eq(uxCompanyDetailReports.id, id),
        eq(uxCompanyDetailReports.companyId, companyId)
      )
    )
    .returning()

  return deleted ?? null
}

export async function ensureUxCompanyDetailReports(company: {
  id: number
  uxDetailFileUrl: string | null
  uxDetailFileName: string | null
}) {
  const existing = await getUxCompanyDetailReportsByCompanyId(company.id)
  if (existing.length > 0 || !company.uxDetailFileUrl) {
    return existing
  }

  const created = await createUxCompanyDetailReport(company.id, {
    reportName: company.uxDetailFileName ?? "UX 평가 상세 보고서",
    fileUrl: company.uxDetailFileUrl,
    fileName: company.uxDetailFileName,
    fileSize: null,
    sortOrder: 0,
  })

  return created ? [created] : []
}

export async function replaceUxCompanyDetailReports(
  companyId: number,
  reports: UpsertUxCompanyDetailReportInput[]
) {
  await db
    .delete(uxCompanyDetailReports)
    .where(eq(uxCompanyDetailReports.companyId, companyId))

  if (reports.length === 0) {
    return []
  }

  return db
    .insert(uxCompanyDetailReports)
    .values(
      reports.map((report, index) => ({
        companyId,
        reportName: report.reportName,
        fileUrl: report.fileUrl,
        fileName: report.fileName,
        fileSize: report.fileSize,
        sortOrder: report.sortOrder ?? index,
      }))
    )
    .returning()
}
