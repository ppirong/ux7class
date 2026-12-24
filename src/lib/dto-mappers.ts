import type { UxCompanyDetailReport, UxEvaluationRequest } from "@/types/database"
import type { UxEvaluationStoryListSource } from "@/db/queries/ux-evaluation-stories"
import {
  excerptStoryText,
  extractFirstStoryImageUrl,
  storyHtmlToPlainText,
} from "@/lib/ux-story-html"
import type {
  HomepageUxCompanyDetailSource,
  HomepageUxCompanySource,
} from "@/db/queries/ux-companies"
import type { PaymentHistorySource } from "@/db/queries/ux-payments"
import { mapArraySafely, toISOString, toSafeNullableNumber, toSafeNumber } from "@/lib/dto-utils"

export interface ClientHomepageMidCategory {
  id: number
  majorCategoryId: number
  name: string
}

export interface ClientHomepageMajorCategory {
  id: number
  name: string
  midCategories: ClientHomepageMidCategory[]
}

export interface ClientHomepageStats {
  reportUploadCount: number
  reportDownloadCount: number
  evaluationRequestCount: number
}

export interface ClientHomepageCompany {
  id: number
  uxClass: number | null
  name: string
  displayDate: string
  viewCount: number
  downloadCount: number
  downloadPrice: number
  improvementDownloadPrice: number
  uxSummaryFileName: string | null
  uxDetailFileName: string | null
  uxImprovementFileName: string | null
  detailReports: ClientUxReportDetailFile[]
  hasSummaryFile: boolean
  hasDetailFile: boolean
  hasImprovementFile: boolean
  hasPaid: boolean
  visitCount: number
  majorCategoryName: string
  midCategoryName: string | null
  categoryLabel: string
}

export interface ClientUxEvaluationRequest {
  id: number
  requesterName: string
  requesterPhone: string
  requesterEmail: string
  siteUrl: string
  signupUrl: string
  requestNotes: string | null
  status: string
  createdAt: string
  updatedAt: string
}

export interface ClientUxReportDetailFile {
  id: number
  reportName: string
  fileName: string | null
}

export interface ClientUxReportDetail {
  id: number
  name: string
  uxClass: number | null
  displayDate: string
  viewCount: number
  downloadCount: number
  downloadPrice: number
  improvementDownloadPrice: number
  uxSummaryFileUrl: string | null
  uxSummaryFileName: string | null
  uxDetailFileName: string | null
  uxImprovementFileName: string | null
  detailReports: ClientUxReportDetailFile[]
  hasSummaryFile: boolean
  hasDetailFile: boolean
  hasImprovementFile: boolean
  hasPaid: boolean
  hasPaidDetail: boolean
  hasPaidImprovement: boolean
}

export interface ClientUxReportNavItem {
  id: number
  name: string
}

export interface ClientUxReportNavigation {
  prevReport: ClientUxReportNavItem | null
  nextReport: ClientUxReportNavItem | null
  totalCount: number
  currentIndex: number
}

export interface ClientUxEvaluationStoryCard {
  id: number
  title: string
  excerpt: string
  coverImageUrl: string | null
  majorCategoryName: string | null
  midCategoryName: string | null
  viewCount: number
  createdAt: string
}

export interface ClientUxEvaluationStoryDetail {
  id: number
  title: string
  content: string
  majorCategoryName: string | null
  midCategoryName: string | null
  viewCount: number
  createdAt: string
}

export interface ClientUxEvaluationStoryNavItem {
  id: number
  title: string
}

export interface ClientUxEvaluationStoryNavigation {
  prevStory: ClientUxEvaluationStoryNavItem | null
  nextStory: ClientUxEvaluationStoryNavItem | null
  totalCount: number
  currentIndex: number
}

export interface ClientPaymentHistoryItem {
  id: number
  companyId: number
  paidAt: string
  uxClass: number | null
  companyName: string
  amount: number
  reportType: string
  downloadPrice: number
  uxSummaryFileName: string | null
  uxDetailFileName: string | null
  uxImprovementFileName: string | null
  improvementDownloadPrice: number
  detailReports: ClientUxReportDetailFile[]
  hasSummaryFile: boolean
  hasDetailFile: boolean
  hasImprovementFile: boolean
}

function getDisplayDate(createdAt: Date | string, updatedAt: Date | string): string {
  const created = new Date(createdAt).getTime()
  const updated = new Date(updatedAt).getTime()
  if (updated - created > 1000) {
    return toISOString(updatedAt)
  }
  return toISOString(createdAt)
}

export function mapHomepageStatsForClient(stats: {
  reportUploadCount: number
  reportDownloadCount: number
  evaluationRequestCount: number
}): ClientHomepageStats {
  return {
    reportUploadCount: toSafeNumber(stats.reportUploadCount),
    reportDownloadCount: toSafeNumber(stats.reportDownloadCount),
    evaluationRequestCount: toSafeNumber(stats.evaluationRequestCount),
  }
}

function getHomepageCategoryLabel(
  majorCategoryName: string,
  midCategoryName: string | null
): string {
  const midName = midCategoryName?.trim() ?? ""
  if (midName.length === 0) {
    return majorCategoryName
  }
  return `${majorCategoryName} / ${midName}`
}

export function mapHomepageCategoryTreeForClient(
  rows: Array<{
    id: number
    name: string
    midCategories: Array<{
      id: number
      majorCategoryId: number
      name: string
    }>
  }>
): ClientHomepageMajorCategory[] {
  return mapArraySafely(rows, (row) => ({
    id: row.id,
    name: row.name,
    midCategories: mapArraySafely(row.midCategories, (mid) => ({
      id: mid.id,
      majorCategoryId: mid.majorCategoryId,
      name: mid.name,
    })),
  }))
}

export function mapHomepageCompanyForClient(
  db: HomepageUxCompanySource,
  paidCompanyIds: number[],
  visitCounts: Record<number, number> = {}
): ClientHomepageCompany {
  const midCategoryName = db.midCategoryName?.trim() ? db.midCategoryName.trim() : null

  return {
    id: db.id,
    uxClass: toSafeNullableNumber(db.uxClass),
    name: db.name,
    displayDate: getDisplayDate(db.createdAt, db.updatedAt),
    viewCount: toSafeNumber(db.viewCount),
    downloadCount: toSafeNumber(db.downloadCount),
    downloadPrice: toSafeNumber(db.downloadPrice),
    improvementDownloadPrice: toSafeNumber(db.improvementDownloadPrice),
    uxSummaryFileName: db.uxSummaryFileName,
    uxDetailFileName: db.uxDetailFileName,
    uxImprovementFileName: db.uxImprovementFileName,
    detailReports: mapArraySafely(db.detailReports ?? [], (report) => ({
      id: report.id,
      reportName: report.reportName,
      fileName: report.fileName,
    })),
    hasSummaryFile: db.hasSummaryFile,
    hasDetailFile: db.hasDetailFile,
    hasImprovementFile: db.hasImprovementFile,
    hasPaid: paidCompanyIds.includes(db.id),
    visitCount: toSafeNumber(visitCounts[db.id] ?? 0),
    majorCategoryName: db.majorCategoryName,
    midCategoryName,
    categoryLabel: getHomepageCategoryLabel(db.majorCategoryName, midCategoryName),
  }
}

export function mapUxReportDetailFilesForClient(
  rows: UxCompanyDetailReport[]
): ClientUxReportDetailFile[] {
  return mapArraySafely(rows, (row) => ({
    id: row.id,
    reportName: row.reportName,
    fileName: row.fileName,
  }))
}

export function mapUxReportDetailForClient(
  db: HomepageUxCompanyDetailSource,
  paidReportTypes: string[],
  detailReports: ClientUxReportDetailFile[] = []
): ClientUxReportDetail {
  const mappedReports =
    detailReports.length > 0
      ? detailReports
      : db.uxDetailFileUrl
        ? [
            {
              id: 0,
              reportName: db.uxDetailFileName ?? "UX 평가 상세 보고서",
              fileName: db.uxDetailFileName,
            },
          ]
        : []

  return {
    id: db.id,
    name: db.name,
    uxClass: toSafeNullableNumber(db.uxClass),
    displayDate: getDisplayDate(db.createdAt, db.updatedAt),
    viewCount: toSafeNumber(db.viewCount),
    downloadCount: toSafeNumber(db.downloadCount),
    downloadPrice: toSafeNumber(db.downloadPrice),
    improvementDownloadPrice: toSafeNumber(db.improvementDownloadPrice),
    uxSummaryFileUrl: db.uxSummaryFileUrl,
    uxSummaryFileName: db.uxSummaryFileName,
    uxDetailFileName: db.uxDetailFileName,
    uxImprovementFileName: db.uxImprovementFileName,
    detailReports: mappedReports,
    hasSummaryFile: Boolean(db.uxSummaryFileUrl),
    hasDetailFile: mappedReports.length > 0 || Boolean(db.uxDetailFileUrl),
    hasImprovementFile: Boolean(db.uxImprovementFileUrl),
    hasPaid: paidReportTypes.length > 0,
    hasPaidDetail: paidReportTypes.includes("detail"),
    hasPaidImprovement: paidReportTypes.includes("improvement"),
  }
}

export function mapUxReportNavigationForClient(navigation: {
  prevReport: { id: number; name: string } | null
  nextReport: { id: number; name: string } | null
  totalCount: number
  currentIndex: number
}): ClientUxReportNavigation {
  return {
    prevReport: navigation.prevReport
      ? { id: navigation.prevReport.id, name: navigation.prevReport.name }
      : null,
    nextReport: navigation.nextReport
      ? { id: navigation.nextReport.id, name: navigation.nextReport.name }
      : null,
    totalCount: toSafeNumber(navigation.totalCount),
    currentIndex: toSafeNumber(navigation.currentIndex),
  }
}

export function mapHomepageCompaniesForClient(
  rows: HomepageUxCompanySource[],
  paidCompanyIds: number[],
  visitCounts: Record<number, number> = {}
): ClientHomepageCompany[] {
  return mapArraySafely(rows, (row) =>
    mapHomepageCompanyForClient(row, paidCompanyIds, visitCounts)
  )
}

export function mapUxEvaluationRequestForClient(
  db: UxEvaluationRequest
): ClientUxEvaluationRequest {
  return {
    id: db.id,
    requesterName: db.requesterName,
    requesterPhone: db.requesterPhone,
    requesterEmail: db.requesterEmail,
    siteUrl: db.siteUrl,
    signupUrl: db.signupUrl,
    requestNotes: db.requestNotes,
    status: db.status,
    createdAt: toISOString(db.createdAt),
    updatedAt: toISOString(db.updatedAt),
  }
}

export function mapUxEvaluationRequestsForClient(
  rows: UxEvaluationRequest[]
): ClientUxEvaluationRequest[] {
  return mapArraySafely(rows, mapUxEvaluationRequestForClient)
}

export function mapPaymentHistoryForClient(
  db: PaymentHistorySource
): ClientPaymentHistoryItem {
  return {
    id: db.id,
    companyId: db.companyId,
    paidAt: toISOString(db.paidAt ?? db.createdAt),
    uxClass: toSafeNullableNumber(db.uxClass),
    companyName: db.companyName,
    amount: toSafeNumber(db.amount),
    reportType: db.reportType,
    downloadPrice: toSafeNumber(db.downloadPrice),
    uxSummaryFileName: db.uxSummaryFileName,
    uxDetailFileName: db.uxDetailFileName,
    uxImprovementFileName: db.uxImprovementFileName,
    improvementDownloadPrice: toSafeNumber(db.improvementDownloadPrice),
    detailReports: mapArraySafely(db.detailReports, (report) => ({
      id: report.id,
      reportName: report.reportName,
      fileName: report.fileName,
    })),
    hasSummaryFile: Boolean(db.uxSummaryFileUrl),
    hasDetailFile: Boolean(db.uxDetailFileUrl) || db.detailReports.length > 0,
    hasImprovementFile: Boolean(db.uxImprovementFileUrl),
  }
}

export function mapPaymentHistoryListForClient(
  rows: PaymentHistorySource[]
): ClientPaymentHistoryItem[] {
  return mapArraySafely(rows, mapPaymentHistoryForClient)
}

function normalizeOptionalName(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? ""
  return trimmed.length > 0 ? trimmed : null
}

export function mapUxEvaluationStoryCardForClient(
  db: UxEvaluationStoryListSource
): ClientUxEvaluationStoryCard {
  const plainText = storyHtmlToPlainText(db.content)
  return {
    id: db.id,
    title: db.title,
    excerpt: excerptStoryText(plainText, 300),
    coverImageUrl: extractFirstStoryImageUrl(db.content),
    majorCategoryName: normalizeOptionalName(db.majorCategoryName),
    midCategoryName: normalizeOptionalName(db.midCategoryName),
    viewCount: toSafeNumber(db.viewCount),
    createdAt: toISOString(db.createdAt),
  }
}

export function mapUxEvaluationStoryCardsForClient(
  rows: UxEvaluationStoryListSource[]
): ClientUxEvaluationStoryCard[] {
  return mapArraySafely(rows, mapUxEvaluationStoryCardForClient)
}

export function mapUxEvaluationStoryDetailForClient(
  db: UxEvaluationStoryListSource
): ClientUxEvaluationStoryDetail {
  return {
    id: db.id,
    title: db.title,
    content: db.content,
    majorCategoryName: normalizeOptionalName(db.majorCategoryName),
    midCategoryName: normalizeOptionalName(db.midCategoryName),
    viewCount: toSafeNumber(db.viewCount),
    createdAt: toISOString(db.createdAt),
  }
}

export function mapUxEvaluationStoryNavigationForClient(navigation: {
  prevStory: ClientUxEvaluationStoryNavItem | null
  nextStory: ClientUxEvaluationStoryNavItem | null
  totalCount: number
  currentIndex: number
}): ClientUxEvaluationStoryNavigation {
  return {
    prevStory: navigation.prevStory
      ? { id: navigation.prevStory.id, title: navigation.prevStory.title }
      : null,
    nextStory: navigation.nextStory
      ? { id: navigation.nextStory.id, title: navigation.nextStory.title }
      : null,
    totalCount: toSafeNumber(navigation.totalCount),
    currentIndex: toSafeNumber(navigation.currentIndex),
  }
}
