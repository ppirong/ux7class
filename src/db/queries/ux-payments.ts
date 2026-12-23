import { db } from "@/db"
import { uxCompanies, uxPaymentEvents, uxPayments } from "@/db/schema"
import { getUxCompanyDetailReportsByCompanyIds } from "@/db/queries/ux-company-detail-reports"
import { and, asc, count, desc, eq, gte, inArray, isNotNull, lt, sum } from "drizzle-orm"
import type { PaymentSortValue } from "@/lib/ux-class-defaults"
import type { UxPayment } from "@/types/database"

export const UX_PAYMENT_STATUS = {
  requested: "requested",
  paid: "paid",
  aborted: "aborted",
} as const

export type UxPaymentStatus =
  (typeof UX_PAYMENT_STATUS)[keyof typeof UX_PAYMENT_STATUS]

export const UX_PAYMENT_EVENT_TYPE = {
  requested: "requested",
  aborted: "aborted",
  succeeded: "succeeded",
} as const

export type UxPaymentEventType =
  (typeof UX_PAYMENT_EVENT_TYPE)[keyof typeof UX_PAYMENT_EVENT_TYPE]

export interface PaymentHistorySource {
  id: number
  clerkUserId: string
  companyId: number
  amount: number
  status: string
  reportType: string
  paidAt: Date | null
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

export interface PaymentStatsSource {
  totalAmount: number
  completedCount: number
  failedCount: number
}

export interface PaymentEventSource {
  id: number
  paymentId: number
  eventType: string
  createdAt: Date
  userName: string
  amount: number
  failReason: string | null
}

export async function createUxPayment(data: {
  clerkUserId: string
  companyId: number
  amount: number
  status?: string
  userName?: string
  reportType?: string
  recvPhone?: string | null
}) {
  const status = data.status ?? UX_PAYMENT_STATUS.paid
  const [created] = await db
    .insert(uxPayments)
    .values({
      clerkUserId: data.clerkUserId,
      userName: data.userName ?? "",
      companyId: data.companyId,
      amount: data.amount,
      status,
      reportType: data.reportType ?? "detail",
      recvPhone: data.recvPhone ?? null,
      paidAt: status === UX_PAYMENT_STATUS.paid ? new Date() : null,
    })
    .returning()

  return created ?? null
}

export async function createUxPaymentEvent(data: {
  paymentId: number
  clerkUserId: string
  userName: string
  eventType: UxPaymentEventType
  amount: number
  failReason?: string | null
}) {
  const [created] = await db
    .insert(uxPaymentEvents)
    .values({
      paymentId: data.paymentId,
      clerkUserId: data.clerkUserId,
      userName: data.userName,
      eventType: data.eventType,
      amount: data.amount,
      failReason: data.failReason ?? null,
    })
    .returning()

  return created ?? null
}

export async function getUxPaymentById(id: number): Promise<UxPayment | null> {
  const rows = await db
    .select()
    .from(uxPayments)
    .where(eq(uxPayments.id, id))
    .limit(1)

  return rows[0] ?? null
}

export async function getUxPaymentByIdAndUserId(
  id: number,
  clerkUserId: string
): Promise<UxPayment | null> {
  const rows = await db
    .select()
    .from(uxPayments)
    .where(and(eq(uxPayments.id, id), eq(uxPayments.clerkUserId, clerkUserId)))
    .limit(1)

  return rows[0] ?? null
}

export async function getUxPaymentByMulNo(mulNo: string): Promise<UxPayment | null> {
  const rows = await db
    .select()
    .from(uxPayments)
    .where(eq(uxPayments.payappMulNo, mulNo))
    .limit(1)

  return rows[0] ?? null
}

export async function getRequestedPaymentsByUserAndCompany(
  clerkUserId: string,
  companyId: number
): Promise<UxPayment[]> {
  return db
    .select()
    .from(uxPayments)
    .where(
      and(
        eq(uxPayments.clerkUserId, clerkUserId),
        eq(uxPayments.companyId, companyId),
        eq(uxPayments.status, UX_PAYMENT_STATUS.requested)
      )
    )
}

export async function getStaleRequestedPayments(
  staleBefore: Date
): Promise<UxPayment[]> {
  return db
    .select()
    .from(uxPayments)
    .where(
      and(
        eq(uxPayments.status, UX_PAYMENT_STATUS.requested),
        lt(uxPayments.createdAt, staleBefore)
      )
    )
}

export async function updateUxPaymentPayAppRequest(data: {
  id: number
  payappMulNo: string
  payappPayUrl: string
  payState?: number | null
}): Promise<UxPayment | null> {
  const [updated] = await db
    .update(uxPayments)
    .set({
      payappMulNo: data.payappMulNo,
      payappPayUrl: data.payappPayUrl,
      payState: data.payState ?? 1,
      updatedAt: new Date(),
    })
    .where(eq(uxPayments.id, data.id))
    .returning()

  return updated ?? null
}

export async function markUxPaymentPaid(data: {
  id: number
  payState: number
  payappMulNo?: string | null
}): Promise<UxPayment | null> {
  const [updated] = await db
    .update(uxPayments)
    .set({
      status: UX_PAYMENT_STATUS.paid,
      payState: data.payState,
      payappMulNo: data.payappMulNo ?? undefined,
      failReason: null,
      paidAt: new Date(),
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(uxPayments.id, data.id),
        inArray(uxPayments.status, [
          UX_PAYMENT_STATUS.requested,
          UX_PAYMENT_STATUS.aborted,
        ])
      )
    )
    .returning()

  return updated ?? null
}

export async function markUxPaymentAborted(data: {
  id: number
  failReason: string
  payState?: number | null
}): Promise<UxPayment | null> {
  const [updated] = await db
    .update(uxPayments)
    .set({
      status: UX_PAYMENT_STATUS.aborted,
      failReason: data.failReason,
      payState: data.payState ?? undefined,
      abortedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(uxPayments.id, data.id),
        eq(uxPayments.status, UX_PAYMENT_STATUS.requested)
      )
    )
    .returning()

  return updated ?? null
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

export async function getPaidPaymentByUserCompanyAndReportType(
  clerkUserId: string,
  companyId: number,
  reportType: string
) {
  const rows = await db
    .select({ id: uxPayments.id })
    .from(uxPayments)
    .where(
      and(
        eq(uxPayments.clerkUserId, clerkUserId),
        eq(uxPayments.companyId, companyId),
        eq(uxPayments.reportType, reportType),
        eq(uxPayments.status, "paid")
      )
    )
    .limit(1)

  return rows[0] ?? null
}

export async function getPaidReportTypesByUserAndCompany(
  clerkUserId: string,
  companyId: number
): Promise<string[]> {
  const rows = await db
    .select({ reportType: uxPayments.reportType })
    .from(uxPayments)
    .where(
      and(
        eq(uxPayments.clerkUserId, clerkUserId),
        eq(uxPayments.companyId, companyId),
        eq(uxPayments.status, "paid")
      )
    )

  return rows.map((row) => row.reportType)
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
      reportType: uxPayments.reportType,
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

async function getPaymentStatsByRange(params: {
  paidFrom?: Date
  paidTo?: Date
  abortedFrom?: Date
  abortedTo?: Date
}): Promise<PaymentStatsSource> {
  const paidConditions = [eq(uxPayments.status, UX_PAYMENT_STATUS.paid)]
  if (params.paidFrom) {
    paidConditions.push(isNotNull(uxPayments.paidAt))
    paidConditions.push(gte(uxPayments.paidAt, params.paidFrom))
  }
  if (params.paidTo) {
    paidConditions.push(lt(uxPayments.paidAt, params.paidTo))
  }

  const abortedConditions = [eq(uxPayments.status, UX_PAYMENT_STATUS.aborted)]
  if (params.abortedFrom) {
    abortedConditions.push(gte(uxPayments.abortedAt, params.abortedFrom))
  }
  if (params.abortedTo) {
    abortedConditions.push(lt(uxPayments.abortedAt, params.abortedTo))
  }

  const [paidRow] = await db
    .select({
      totalAmount: sum(uxPayments.amount),
      completedCount: count(),
    })
    .from(uxPayments)
    .where(and(...paidConditions))

  const [abortedRow] = await db
    .select({
      failedCount: count(),
    })
    .from(uxPayments)
    .where(and(...abortedConditions))

  return {
    totalAmount: Number(paidRow?.totalAmount ?? 0) || 0,
    completedCount: Number(paidRow?.completedCount ?? 0),
    failedCount: Number(abortedRow?.failedCount ?? 0),
  }
}

export async function getTotalPaymentStats(): Promise<PaymentStatsSource> {
  return getPaymentStatsByRange({})
}

export async function getMonthlyPaymentStats(
  monthStart: Date,
  monthEnd: Date
): Promise<PaymentStatsSource> {
  return getPaymentStatsByRange({
    paidFrom: monthStart,
    paidTo: monthEnd,
    abortedFrom: monthStart,
    abortedTo: monthEnd,
  })
}

export async function getPaymentEventsForAdmin(): Promise<PaymentEventSource[]> {
  return db
    .select({
      id: uxPaymentEvents.id,
      paymentId: uxPaymentEvents.paymentId,
      eventType: uxPaymentEvents.eventType,
      createdAt: uxPaymentEvents.createdAt,
      userName: uxPaymentEvents.userName,
      amount: uxPaymentEvents.amount,
      failReason: uxPaymentEvents.failReason,
    })
    .from(uxPaymentEvents)
    .orderBy(desc(uxPaymentEvents.createdAt), desc(uxPaymentEvents.id))
}

export async function hasPaymentEvent(params: {
  paymentId: number
  eventType: UxPaymentEventType
}): Promise<boolean> {
  const rows = await db
    .select({ id: uxPaymentEvents.id })
    .from(uxPaymentEvents)
    .where(
      and(
        eq(uxPaymentEvents.paymentId, params.paymentId),
        eq(uxPaymentEvents.eventType, params.eventType)
      )
    )
    .limit(1)

  return Boolean(rows[0])
}
