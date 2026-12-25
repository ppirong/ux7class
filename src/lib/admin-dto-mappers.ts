import type {
  MajorCategory,
  MidCategory,
  UxCompany,
  UxCompanyDetailReport,
  UxEvaluationRequest,
  UxGroup,
} from "@/types/database"
import type { UxEvaluationStoryListSource } from "@/db/queries/ux-evaluation-stories"
import type {
  PaymentEventSource,
  PaymentStatsSource,
} from "@/db/queries/ux-payments"
import {
  mapArraySafely,
  toISOString,
  toSafeArray,
  toSafeNullableNumber,
  toSafeNumber,
} from "@/lib/dto-utils"

export interface ClientMidCategoryManagementData {
  id: number
  majorCategoryId: number
  name: string
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export interface ClientMajorCategoryManagementData {
  id: number
  name: string
  sortOrder: number
  createdAt: string
  updatedAt: string
  midCategories: ClientMidCategoryManagementData[]
  groupCount: number
}

export interface ClientGroupManagementData {
  id: number
  name: string
  majorCategoryId: number
  midCategoryId: number | null
  majorCategoryName: string
  midCategoryName: string | null
  categoryLabel: string
  companyCount: number
  representativeCompanies: string[]
  createdAt: string
  updatedAt: string
}

export interface ClientCompanyManagementData {
  id: number
  groupId: number
  uxClass: number | null
  name: string
  ecommerceHomeUrl: string
  signupUrl: string
  loginId: string
  loginPassword: string
  uxSummaryFileUrl: string | null
  uxSummaryFileName: string | null
  uxSummaryFileSize: number | null
  uxDetailFileUrl: string | null
  uxDetailFileName: string | null
  uxDetailFileSize: number | null
  uxImprovementFileUrl: string | null
  uxImprovementFileName: string | null
  uxImprovementFileSize: number | null
  downloadPrice: number
  improvementDownloadPrice: number
  isPublic: boolean
  showOnHomepage: boolean
  viewCount: number
  downloadCount: number
  createdAt: string
  updatedAt: string
}

export interface ClientCompanyDetailReportManagementData {
  id: number
  companyId: number
  reportName: string
  fileUrl: string
  fileName: string | null
  fileSize: number | null
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export interface ClientPaymentStatsManagementData {
  totalAmount: number
  completedCount: number
  failedCount: number
}

export interface ClientPaymentEventManagementData {
  id: number
  paymentId: number
  eventType: string
  eventLabel: string
  date: string
  time: string
  userName: string
  amount: number
  failReason: string
}

export interface ClientUxEvaluationRequestManagementData {
  id: number
  requesterName: string
  requesterPhone: string
  requesterEmail: string
  siteUrl: string
  signupUrl: string
  loginId: string
  requestNotes: string | null
  status: string
  createdAt: string
  updatedAt: string
}

export interface ClientUxEvaluationStoryManagementData {
  id: number
  title: string
  majorCategoryName: string | null
  viewCount: number
  createdAt: string
}

export interface ClientUxEvaluationStoryEditData {
  id: number
  title: string
  content: string
  majorCategoryId: number | null
  midCategoryId: number | null
}

export interface GroupManagementSource {
  id: number
  name: string
  majorCategoryId: number
  midCategoryId: number | null
  majorCategoryName: string
  midCategoryName: string | null
  companyCount: number
  representativeCompanies: string[]
  createdAt: Date | string
  updatedAt: Date | string
}

export function mapMidCategoryManagementForClient(
  db: MidCategory
): ClientMidCategoryManagementData {
  return {
    id: db.id,
    majorCategoryId: db.majorCategoryId,
    name: db.name,
    sortOrder: toSafeNumber(db.sortOrder),
    createdAt: toISOString(db.createdAt),
    updatedAt: toISOString(db.updatedAt),
  }
}

export function mapMajorCategoryManagementForClient(
  db: MajorCategory,
  midCategoryRows: MidCategory[],
  groupCount: number
): ClientMajorCategoryManagementData {
  return {
    id: db.id,
    name: db.name,
    sortOrder: toSafeNumber(db.sortOrder),
    createdAt: toISOString(db.createdAt),
    updatedAt: toISOString(db.updatedAt),
    midCategories: mapArraySafely(midCategoryRows, mapMidCategoryManagementForClient),
    groupCount: toSafeNumber(groupCount),
  }
}

export function mapGroupManagementForClient(
  db: GroupManagementSource
): ClientGroupManagementData {
  const midName = db.midCategoryName
  const categoryLabel = midName
    ? `${db.majorCategoryName} / ${midName}`
    : db.majorCategoryName

  return {
    id: db.id,
    name: db.name,
    majorCategoryId: db.majorCategoryId,
    midCategoryId: db.midCategoryId,
    majorCategoryName: db.majorCategoryName,
    midCategoryName: midName,
    categoryLabel,
    companyCount: toSafeNumber(db.companyCount),
    representativeCompanies: toSafeArray(db.representativeCompanies),
    createdAt: toISOString(db.createdAt),
    updatedAt: toISOString(db.updatedAt),
  }
}

export function mapCompanyManagementForClient(
  db: UxCompany,
  fileSizes?: {
    uxSummaryFileSize?: number | null
    uxDetailFileSize?: number | null
    uxImprovementFileSize?: number | null
  }
): ClientCompanyManagementData {
  return {
    id: db.id,
    groupId: db.groupId,
    uxClass: toSafeNullableNumber(db.uxClass),
    name: db.name,
    ecommerceHomeUrl: db.ecommerceHomeUrl,
    signupUrl: db.signupUrl,
    loginId: db.loginId,
    loginPassword: db.loginPassword,
    uxSummaryFileUrl: db.uxSummaryFileUrl,
    uxSummaryFileName: db.uxSummaryFileName,
    uxSummaryFileSize:
      fileSizes?.uxSummaryFileSize === undefined || fileSizes.uxSummaryFileSize === null
        ? null
        : toSafeNumber(fileSizes.uxSummaryFileSize),
    uxDetailFileUrl: db.uxDetailFileUrl,
    uxDetailFileName: db.uxDetailFileName,
    uxDetailFileSize:
      fileSizes?.uxDetailFileSize === undefined || fileSizes.uxDetailFileSize === null
        ? null
        : toSafeNumber(fileSizes.uxDetailFileSize),
    uxImprovementFileUrl: db.uxImprovementFileUrl,
    uxImprovementFileName: db.uxImprovementFileName,
    uxImprovementFileSize:
      fileSizes?.uxImprovementFileSize === undefined ||
      fileSizes.uxImprovementFileSize === null
        ? null
        : toSafeNumber(fileSizes.uxImprovementFileSize),
    downloadPrice: toSafeNumber(db.downloadPrice),
    improvementDownloadPrice: toSafeNumber(db.improvementDownloadPrice),
    isPublic: Boolean(db.isPublic),
    showOnHomepage: Boolean(db.showOnHomepage),
    viewCount: toSafeNumber(db.viewCount),
    downloadCount: toSafeNumber(db.downloadCount),
    createdAt: toISOString(db.createdAt),
    updatedAt: toISOString(db.updatedAt),
  }
}

export function mapCompanyDetailReportManagementForClient(
  db: UxCompanyDetailReport,
  fileSize?: number | null
): ClientCompanyDetailReportManagementData {
  const resolvedSize = fileSize ?? db.fileSize
  return {
    id: db.id,
    companyId: db.companyId,
    reportName: db.reportName,
    fileUrl: db.fileUrl,
    fileName: db.fileName,
    fileSize: resolvedSize === null || resolvedSize === undefined ? null : toSafeNumber(resolvedSize),
    sortOrder: toSafeNumber(db.sortOrder),
    createdAt: toISOString(db.createdAt),
    updatedAt: toISOString(db.updatedAt),
  }
}

export function mapCompanyDetailReportsManagementForClient(
  rows: UxCompanyDetailReport[],
  fileSizes: Record<number, number | null> = {}
): ClientCompanyDetailReportManagementData[] {
  return mapArraySafely(rows, (row) =>
    mapCompanyDetailReportManagementForClient(row, fileSizes[row.id] ?? row.fileSize)
  )
}

export function mapUxEvaluationRequestManagementForClient(
  db: UxEvaluationRequest
): ClientUxEvaluationRequestManagementData {
  return {
    id: db.id,
    requesterName: db.requesterName,
    requesterPhone: db.requesterPhone,
    requesterEmail: db.requesterEmail,
    siteUrl: db.siteUrl,
    signupUrl: db.signupUrl,
    loginId: db.loginId,
    requestNotes: db.requestNotes,
    status: db.status,
    createdAt: toISOString(db.createdAt),
    updatedAt: toISOString(db.updatedAt),
  }
}

export function mapUxEvaluationRequestsManagementForClient(
  rows: UxEvaluationRequest[]
): ClientUxEvaluationRequestManagementData[] {
  return mapArraySafely(rows, mapUxEvaluationRequestManagementForClient)
}

export function mapGroupsManagementForClient(
  rows: GroupManagementSource[]
): ClientGroupManagementData[] {
  return mapArraySafely(rows, mapGroupManagementForClient)
}

export function mapCompaniesManagementForClient(
  rows: UxCompany[]
): ClientCompanyManagementData[] {
  return mapArraySafely(rows, (row) => mapCompanyManagementForClient(row))
}

function getPaymentEventLabel(eventType: string): string {
  if (eventType === "requested") {
    return "결제 요청"
  }
  if (eventType === "aborted") {
    return "결제 중단"
  }
  if (eventType === "succeeded") {
    return "결제 성공"
  }
  return eventType
}

function formatKoreaDate(value: Date | string): string {
  return new Date(value).toLocaleDateString("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
}

function formatKoreaTime(value: Date | string): string {
  return new Date(value).toLocaleTimeString("ko-KR", {
    timeZone: "Asia/Seoul",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  })
}

export function mapPaymentStatsManagementForClient(
  db: PaymentStatsSource
): ClientPaymentStatsManagementData {
  return {
    totalAmount: toSafeNumber(db.totalAmount),
    completedCount: toSafeNumber(db.completedCount),
    failedCount: toSafeNumber(db.failedCount),
  }
}

export function mapPaymentEventManagementForClient(
  db: PaymentEventSource
): ClientPaymentEventManagementData {
  return {
    id: db.id,
    paymentId: db.paymentId,
    eventType: db.eventType,
    eventLabel: getPaymentEventLabel(db.eventType),
    date: formatKoreaDate(db.createdAt),
    time: formatKoreaTime(db.createdAt),
    userName: db.userName || "이름 없음",
    amount: toSafeNumber(db.amount),
    failReason: db.failReason?.trim() ? db.failReason : "-",
  }
}

export function mapPaymentEventsManagementForClient(
  rows: PaymentEventSource[]
): ClientPaymentEventManagementData[] {
  return mapArraySafely(rows, mapPaymentEventManagementForClient)
}

export function mapUxEvaluationStoryManagementForClient(
  db: UxEvaluationStoryListSource
): ClientUxEvaluationStoryManagementData {
  const majorCategoryName = db.majorCategoryName?.trim() ?? ""
  return {
    id: db.id,
    title: db.title,
    majorCategoryName: majorCategoryName.length > 0 ? majorCategoryName : null,
    viewCount: toSafeNumber(db.viewCount),
    createdAt: toISOString(db.createdAt),
  }
}

export function mapUxEvaluationStoriesManagementForClient(
  rows: UxEvaluationStoryListSource[]
): ClientUxEvaluationStoryManagementData[] {
  return mapArraySafely(rows, mapUxEvaluationStoryManagementForClient)
}

export function mapUxEvaluationStoryEditForClient(
  db: UxEvaluationStoryListSource
): ClientUxEvaluationStoryEditData {
  return {
    id: db.id,
    title: db.title,
    content: db.content,
    majorCategoryId: db.majorCategoryId,
    midCategoryId: db.midCategoryId,
  }
}

export function mapUxGroupForClient(db: UxGroup): {
  id: number
  name: string
  majorCategoryId: number
  midCategoryId: number | null
  createdAt: string
  updatedAt: string
} {
  return {
    id: db.id,
    name: db.name,
    majorCategoryId: db.majorCategoryId,
    midCategoryId: db.midCategoryId,
    createdAt: toISOString(db.createdAt),
    updatedAt: toISOString(db.updatedAt),
  }
}
