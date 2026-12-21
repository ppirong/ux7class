import type { MajorCategory, MidCategory, UxCompany, UxGroup } from "@/types/database"
import {
  mapArraySafely,
  toISOString,
  toSafeArray,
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
  uxImprovementFileUrl: string | null
  uxImprovementFileName: string | null
  downloadPrice: number
  improvementDownloadPrice: number
  isPublic: boolean
  showOnHomepage: boolean
  viewCount: number
  downloadCount: number
  createdAt: string
  updatedAt: string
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
  db: UxCompany
): ClientCompanyManagementData {
  return {
    id: db.id,
    groupId: db.groupId,
    uxClass: toSafeNumber(db.uxClass),
    name: db.name,
    ecommerceHomeUrl: db.ecommerceHomeUrl,
    signupUrl: db.signupUrl,
    loginId: db.loginId,
    loginPassword: db.loginPassword,
    uxSummaryFileUrl: db.uxSummaryFileUrl,
    uxSummaryFileName: db.uxSummaryFileName,
    uxDetailFileUrl: db.uxDetailFileUrl,
    uxDetailFileName: db.uxDetailFileName,
    uxImprovementFileUrl: db.uxImprovementFileUrl,
    uxImprovementFileName: db.uxImprovementFileName,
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

export function mapGroupsManagementForClient(
  rows: GroupManagementSource[]
): ClientGroupManagementData[] {
  return mapArraySafely(rows, mapGroupManagementForClient)
}

export function mapCompaniesManagementForClient(
  rows: UxCompany[]
): ClientCompanyManagementData[] {
  return mapArraySafely(rows, mapCompanyManagementForClient)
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
