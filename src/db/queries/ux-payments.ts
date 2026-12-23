import { db } from "@/db"
import { uxCompanies, uxPayments } from "@/db/schema"
import { getUxCompanyDetailReportsByCompanyIds } from "@/db/queries/ux-company-detail-reports"
import { and, asc, desc, eq } from "drizzle-orm"
import type { PaymentSortValue } from "@/lib/ux-class-defaults"

export interface PaymentHistorySource {
  id: number
  clerkUserId: string
  companyId: number
  amount: number
  status: string
  paidAt: Date
  createdAt: Date
  uxClass: number | null
  companyName: string
  downloadPrice: number
  uxSummaryFileUrl: string | null
  uxSummaryFileName: string | null
  uxDetailFileUrl: string | null
  uxDetailFileName: string | null
  uxImprovementFileUrl: string | null
  uxImprovementFileName: string | null
  improvementDownloadPrice: number
  detailReports: Array<{
    id: number
    reportName: string
    fileName: string | null
  }>
}

export async function createUxPayment(data: {
  clerkUserId: string
  companyId: number
  amount: number
  status?: string
}) {
  const [created] = await db
    .insert(uxPayments)
    .values({
      clerkUserId: data.clerkUserId,
      companyId: data.companyId,
      amount: data.amount,
      status: data.status ?? "paid",
    })
    .returning()

  return created ?? null
}

export async function getPaidCompanyIdsByUserId(clerkUserId: string): Promise<number[]> {
  const rows = await db
    .select({ companyId: uxPayments.companyId })
    .from(uxPayments)
    .where(
      and(
        eq(uxPayments.clerkUserId, clerkUserId),
        eq(uxPayments.status, "paid")
      )
    )

  return rows.map((row) => row.companyId)
}

export async function getPaidPaymentByUserAndCompany(
  clerkUserId: string,
  companyId: number
) {
  const rows = await db
    .select({ id: uxPayments.id })
    .from(uxPayments)
    .where(
      and(
        eq(uxPayments.clerkUserId, clerkUserId),
        eq(uxPayments.companyId, companyId),
        eq(uxPayments.status, "paid")
      )
    )
    .limit(1)

  return rows[0] ?? null
}

export async function getPaymentHistoryByUserId(
  clerkUserId: string,
  sort: PaymentSortValue
): Promise<PaymentHistorySource[]> {
  const orderBy =
    sort === "name"
      ? asc(uxCompanies.name)
      : sort === "uxClass"
        ? desc(uxCompanies.uxClass)
        : desc(uxPayments.paidAt)

  const rows = await db
    .select({
      id: uxPayments.id,
      clerkUserId: uxPayments.clerkUserId,
      companyId: uxPayments.companyId,
      amount: uxPayments.amount,
      status: uxPayments.status,
      paidAt: uxPayments.paidAt,
      createdAt: uxPayments.createdAt,
      uxClass: uxCompanies.uxClass,
      companyName: uxCompanies.name,
      downloadPrice: uxCompanies.downloadPrice,
      improvementDownloadPrice: uxCompanies.improvementDownloadPrice,
      uxSummaryFileUrl: uxCompanies.uxSummaryFileUrl,
      uxSummaryFileName: uxCompanies.uxSummaryFileName,
      uxDetailFileUrl: uxCompanies.uxDetailFileUrl,
      uxDetailFileName: uxCompanies.uxDetailFileName,
      uxImprovementFileUrl: uxCompanies.uxImprovementFileUrl,
      uxImprovementFileName: uxCompanies.uxImprovementFileName,
    })
    .from(uxPayments)
    .innerJoin(uxCompanies, eq(uxPayments.companyId, uxCompanies.id))
    .where(
      and(
        eq(uxPayments.clerkUserId, clerkUserId),
        eq(uxPayments.status, "paid")
      )
    )
    .orderBy(orderBy)

  const detailReports = await getUxCompanyDetailReportsByCompanyIds(
    rows.map((row) => row.companyId)
  )
  const reportsByCompanyId = new Map<number, PaymentHistorySource["detailReports"]>()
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
    detailReports: reportsByCompanyId.get(row.companyId) ?? [],
  }))
}
