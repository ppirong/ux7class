import { db } from "@/db"
import { uxCompanies, uxPayments } from "@/db/schema"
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
  uxClass: number
  companyName: string
  downloadPrice: number
  uxSummaryFileUrl: string | null
  uxSummaryFileName: string | null
  uxDetailFileUrl: string | null
  uxDetailFileName: string | null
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

  return db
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
      uxSummaryFileUrl: uxCompanies.uxSummaryFileUrl,
      uxSummaryFileName: uxCompanies.uxSummaryFileName,
      uxDetailFileUrl: uxCompanies.uxDetailFileUrl,
      uxDetailFileName: uxCompanies.uxDetailFileName,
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
}
