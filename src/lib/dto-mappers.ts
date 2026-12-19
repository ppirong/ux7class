import type { UxCompany } from "@/types/database"
import type { PaymentHistorySource } from "@/db/queries/ux-payments"
import { mapArraySafely, toISOString, toSafeNumber } from "@/lib/dto-utils"

export interface ClientHomepageCompany {
  id: number
  uxClass: number
  name: string
  displayDate: string
  viewCount: number
  downloadCount: number
  downloadPrice: number
  uxSummaryFileName: string | null
  uxDetailFileName: string | null
  hasSummaryFile: boolean
  hasDetailFile: boolean
  hasPaid: boolean
}

export interface ClientPaymentHistoryItem {
  id: number
  companyId: number
  paidAt: string
  uxClass: number
  companyName: string
  amount: number
  downloadPrice: number
  uxSummaryFileName: string | null
  uxDetailFileName: string | null
  hasSummaryFile: boolean
  hasDetailFile: boolean
}

function getDisplayDate(createdAt: Date | string, updatedAt: Date | string): string {
  const created = new Date(createdAt).getTime()
  const updated = new Date(updatedAt).getTime()
  if (updated - created > 1000) {
    return toISOString(updatedAt)
  }
  return toISOString(createdAt)
}

export function mapHomepageCompanyForClient(
  db: UxCompany,
  paidCompanyIds: number[]
): ClientHomepageCompany {
  return {
    id: db.id,
    uxClass: toSafeNumber(db.uxClass),
    name: db.name,
    displayDate: getDisplayDate(db.createdAt, db.updatedAt),
    viewCount: toSafeNumber(db.viewCount),
    downloadCount: toSafeNumber(db.downloadCount),
    downloadPrice: toSafeNumber(db.downloadPrice),
    uxSummaryFileName: db.uxSummaryFileName,
    uxDetailFileName: db.uxDetailFileName,
    hasSummaryFile: Boolean(db.uxSummaryFileUrl),
    hasDetailFile: Boolean(db.uxDetailFileUrl),
    hasPaid: paidCompanyIds.includes(db.id),
  }
}

export function mapHomepageCompaniesForClient(
  rows: UxCompany[],
  paidCompanyIds: number[]
): ClientHomepageCompany[] {
  return mapArraySafely(rows, (row) => mapHomepageCompanyForClient(row, paidCompanyIds))
}

export function mapPaymentHistoryForClient(
  db: PaymentHistorySource
): ClientPaymentHistoryItem {
  return {
    id: db.id,
    companyId: db.companyId,
    paidAt: toISOString(db.paidAt),
    uxClass: toSafeNumber(db.uxClass),
    companyName: db.companyName,
    amount: toSafeNumber(db.amount),
    downloadPrice: toSafeNumber(db.downloadPrice),
    uxSummaryFileName: db.uxSummaryFileName,
    uxDetailFileName: db.uxDetailFileName,
    hasSummaryFile: Boolean(db.uxSummaryFileUrl),
    hasDetailFile: Boolean(db.uxDetailFileUrl),
  }
}

export function mapPaymentHistoryListForClient(
  rows: PaymentHistorySource[]
): ClientPaymentHistoryItem[] {
  return mapArraySafely(rows, mapPaymentHistoryForClient)
}
