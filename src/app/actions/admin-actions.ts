"use server"

import { z } from "zod"
import { revalidatePath, revalidateTag } from "next/cache"
import { HOMEPAGE_PUBLIC_CACHE_TAG } from "@/lib/homepage-cache"
import { redirect } from "next/navigation"
import { put } from "@vercel/blob"
import { v4 as uuidv4 } from "uuid"
import { requireAdmin } from "@/lib/admin-auth"
import {
  deleteBlobFile,
  getBlobFileSize,
  isManagedReportBlobUrl,
} from "@/lib/blob-storage"
import { isHtmlUploadFile } from "@/lib/report-file"
import {
  createMajorCategory,
  createMidCategory,
  deleteMajorCategory,
  deleteMidCategory,
  ensureDefaultCategories,
  findMajorCategoryByName,
  getMajorCategoryById,
  getMidCategoriesByMajorId,
  getMidCategoryById,
  updateMajorCategory,
  updateMidCategory,
} from "@/db/queries/categories"
import { createUxGroup, getUxGroupById } from "@/db/queries/ux-groups"
import {
  createUxCompany,
  getUxCompanyByFileUrl,
  getUxCompanyByIdAndGroupId,
  updateUxCompany,
  updateUxCompanyReportFiles,
} from "@/db/queries/ux-companies"
import {
  deleteUxCompanyDetailReport,
  getUxCompanyDetailReportByFileUrl,
  getUxCompanyDetailReportByIdAndCompanyId,
  getUxCompanyDetailReportsByCompanyId,
  replaceUxCompanyDetailReports,
  type UpsertUxCompanyDetailReportInput,
} from "@/db/queries/ux-company-detail-reports"

const CategoryNameSchema = z.object({
  name: z.string().trim().min(1, "이름을 입력해주세요.").max(100),
})

const CreateGroupSchema = z.object({
  name: z.string().trim().min(1, "그룹 이름을 입력해주세요.").max(255),
  majorCategoryId: z.coerce.number().int().positive(),
  midCategoryId: z.union([z.coerce.number().int().positive(), z.null()]),
})

const OptionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (value) => value.length === 0 || z.string().url().safeParse(value).success,
    "링크 형식이 올바르지 않습니다."
  )

const CompanyFieldsSchema = z.object({
  groupId: z.coerce.number().int().positive(),
  uxClass: z
    .union([
      z.literal("none"),
      z.literal(""),
      z.coerce.number().int().min(1).max(7),
    ])
    .transform((value) => (value === "none" || value === "" ? null : value)),
  name: z.string().trim().min(1, "웹사이트 이름을 입력해주세요.").max(255),
  ecommerceHomeUrl: OptionalUrlSchema,
  signupUrl: OptionalUrlSchema,
  loginId: z.string().trim().max(255),
  loginPassword: z.string().max(255),
  downloadPrice: z.coerce.number().int().min(0),
  improvementDownloadPrice: z.coerce.number().int().min(0),
  isPublic: z.boolean(),
  showOnHomepage: z.boolean(),
})

export interface ActionResult {
  success: boolean
  message: string
  id?: number
}

function isNextRedirect(error: unknown): boolean {
  return Boolean(
    error &&
      typeof error === "object" &&
      "digest" in error &&
      typeof error.digest === "string" &&
      error.digest.startsWith("NEXT_REDIRECT")
  )
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof z.ZodError) {
    return error.issues[0]?.message ?? fallback
  }
  if (error instanceof Error) {
    return error.message
  }
  return fallback
}

function getFormString(formData: FormData, key: string): string {
  const value = formData.get(key)
  return typeof value === "string" ? value : ""
}

function getFormBoolean(formData: FormData, key: string): boolean {
  const value = formData.get(key)
  return value === "on" || value === "true" || value === "1"
}

function getFormFile(formData: FormData, key: string): File | null {
  const value = formData.get(key)
  if (value instanceof File && value.size > 0) {
    return value
  }
  return null
}

async function uploadReportFile(
  file: File,
  options?: { allowHtml?: boolean }
): Promise<{ url: string; fileName: string; fileSize: number }> {
  const maxSize = 10 * 1024 * 1024
  if (file.size > maxSize) {
    throw new Error("파일 크기는 10MB를 초과할 수 없습니다.")
  }

  const allowHtml = options?.allowHtml === true
  const htmlFile = isHtmlUploadFile(file)

  if (htmlFile && !allowHtml) {
    throw new Error("HTML 파일은 UX 평가 요약 보고서에만 업로드할 수 있습니다.")
  }

  const allowedTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/haansofthwp",
    "application/x-hwp",
    "image/jpeg",
    "image/png",
    "image/webp",
  ]
  if (allowHtml) {
    allowedTypes.push("text/html", "application/xhtml+xml")
  }

  if (!htmlFile && file.type && !allowedTypes.includes(file.type)) {
    throw new Error(
      allowHtml
        ? "PDF, HTML, Word, 한글, 이미지 파일만 업로드할 수 있습니다."
        : "PDF, Word, 한글, 이미지 파일만 업로드할 수 있습니다."
    )
  }

  const extension = htmlFile
    ? file.name.toLowerCase().endsWith(".htm")
      ? "htm"
      : "html"
    : file.name.split(".").pop() || "bin"
  const uniqueFileName = `ux-reports/${uuidv4()}.${extension}`
  const blob = await put(uniqueFileName, file, {
    access: "public",
    contentType: htmlFile
      ? "text/html; charset=utf-8"
      : file.type || "application/octet-stream",
  })
  const blobSize = await getBlobFileSize(blob.url)

  return { url: blob.url, fileName: file.name, fileSize: blobSize ?? file.size }
}

function parseDetailReportsFromForm(
  formData: FormData
): UpsertUxCompanyDetailReportInput[] {
  const countValue = Number(getFormString(formData, "detailReportCount"))
  const count = Number.isInteger(countValue) && countValue > 0 ? countValue : 0
  const reports: UpsertUxCompanyDetailReportInput[] = []

  for (let index = 0; index < count; index += 1) {
    const reportName = getFormString(formData, `detailReportName_${index}`).trim()
    const fileUrl = getFormString(formData, `detailReportUrl_${index}`).trim()
    const fileName = getFormString(formData, `detailReportFileName_${index}`).trim()
    const fileSizeValue = Number(getFormString(formData, `detailReportFileSize_${index}`))

    if (!fileUrl) {
      continue
    }
    if (!isManagedReportBlobUrl(fileUrl)) {
      throw new Error("상세 보고서 파일 경로가 올바르지 않습니다.")
    }
    if (!reportName) {
      throw new Error("UX 평가 상세 보고서 이름을 입력해주세요.")
    }

    reports.push({
      reportName,
      fileUrl,
      fileName: fileName || null,
      fileSize: Number.isFinite(fileSizeValue) && fileSizeValue > 0 ? fileSizeValue : null,
      sortOrder: reports.length,
    })
  }

  return reports
}

async function syncPrimaryDetailFile(
  companyId: number,
  reports: UpsertUxCompanyDetailReportInput[]
): Promise<void> {
  const primary = reports[0]
  await updateUxCompanyReportFiles(companyId, {
    uxDetailFileUrl: primary?.fileUrl ?? null,
    uxDetailFileName: primary?.fileName ?? primary?.reportName ?? null,
  })
}

function revalidateAdminPaths(groupId?: number): void {
  revalidatePath("/admin")
  revalidatePath("/")
  revalidateTag(HOMEPAGE_PUBLIC_CACHE_TAG)
  if (groupId) {
    revalidatePath(`/admin/groups/${groupId}`)
    revalidatePath(`/admin/groups/${groupId}/companies/new`)
  }
}

export async function createMajorCategoryAction(name: string): Promise<ActionResult> {
  try {
    await requireAdmin()
    await ensureDefaultCategories()
    const input = CategoryNameSchema.parse({ name })
    const existing = await findMajorCategoryByName(input.name)
    if (existing) {
      return { success: false, message: "같은 이름의 대 카테고리가 이미 있습니다." }
    }
    const created = await createMajorCategory(input.name)
    revalidateAdminPaths()
    return {
      success: true,
      message: "대 카테고리를 추가했습니다.",
      id: created?.id,
    }
  } catch (error) {
    if (isNextRedirect(error)) {
      throw error
    }
    return { success: false, message: getErrorMessage(error, "대 카테고리 추가에 실패했습니다.") }
  }
}

export async function updateMajorCategoryAction(
  id: number,
  name: string
): Promise<ActionResult> {
  try {
    await requireAdmin()
    const input = CategoryNameSchema.parse({ name })
    const existing = await findMajorCategoryByName(input.name)
    if (existing && existing.id !== id) {
      return { success: false, message: "같은 이름의 대 카테고리가 이미 있습니다." }
    }
    await updateMajorCategory(id, input.name)
    revalidateAdminPaths()
    return { success: true, message: "대 카테고리를 수정했습니다." }
  } catch (error) {
    if (isNextRedirect(error)) {
      throw error
    }
    return { success: false, message: getErrorMessage(error, "대 카테고리 수정에 실패했습니다.") }
  }
}

export async function deleteMajorCategoryAction(id: number): Promise<ActionResult> {
  try {
    await requireAdmin()
    await deleteMajorCategory(id)
    revalidateAdminPaths()
    return { success: true, message: "대 카테고리를 삭제했습니다." }
  } catch (error) {
    if (isNextRedirect(error)) {
      throw error
    }
    return { success: false, message: getErrorMessage(error, "대 카테고리 삭제에 실패했습니다.") }
  }
}

export async function createMidCategoryAction(
  majorCategoryId: number,
  name: string
): Promise<ActionResult> {
  try {
    await requireAdmin()
    const input = CategoryNameSchema.parse({ name })
    const major = await getMajorCategoryById(majorCategoryId)
    if (!major) {
      return { success: false, message: "대 카테고리를 찾을 수 없습니다." }
    }
    const created = await createMidCategory(majorCategoryId, input.name)
    revalidateAdminPaths()
    return {
      success: true,
      message: "중 카테고리를 추가했습니다.",
      id: created?.id,
    }
  } catch (error) {
    if (isNextRedirect(error)) {
      throw error
    }
    return { success: false, message: getErrorMessage(error, "중 카테고리 추가에 실패했습니다.") }
  }
}

export async function updateMidCategoryAction(
  id: number,
  name: string
): Promise<ActionResult> {
  try {
    await requireAdmin()
    const input = CategoryNameSchema.parse({ name })
    await updateMidCategory(id, input.name)
    revalidateAdminPaths()
    return { success: true, message: "중 카테고리를 수정했습니다." }
  } catch (error) {
    if (isNextRedirect(error)) {
      throw error
    }
    return { success: false, message: getErrorMessage(error, "중 카테고리 수정에 실패했습니다.") }
  }
}

export async function deleteMidCategoryAction(id: number): Promise<ActionResult> {
  try {
    await requireAdmin()
    await deleteMidCategory(id)
    revalidateAdminPaths()
    return { success: true, message: "중 카테고리를 삭제했습니다." }
  } catch (error) {
    if (isNextRedirect(error)) {
      throw error
    }
    return { success: false, message: getErrorMessage(error, "중 카테고리 삭제에 실패했습니다.") }
  }
}

export async function createGroupAction(data: {
  name: string
  majorCategoryId: number
  midCategoryId: number | null
}): Promise<ActionResult> {
  try {
    await requireAdmin()
    const input = CreateGroupSchema.parse(data)
    const major = await getMajorCategoryById(input.majorCategoryId)
    if (!major) {
      return { success: false, message: "대 카테고리를 찾을 수 없습니다." }
    }

    const mids = await getMidCategoriesByMajorId(input.majorCategoryId)
    if (mids.length > 0) {
      if (input.midCategoryId === null) {
        return { success: false, message: "중 카테고리를 선택해주세요." }
      }
      const mid = await getMidCategoryById(input.midCategoryId)
      if (!mid || mid.majorCategoryId !== input.majorCategoryId) {
        return { success: false, message: "중 카테고리가 올바르지 않습니다." }
      }
    }

    const created = await createUxGroup({
      name: input.name,
      majorCategoryId: input.majorCategoryId,
      midCategoryId: mids.length > 0 ? input.midCategoryId : null,
    })

    revalidateAdminPaths(created?.id)
    return {
      success: true,
      message: "그룹을 생성했습니다.",
      id: created?.id,
    }
  } catch (error) {
    if (isNextRedirect(error)) {
      throw error
    }
    return { success: false, message: getErrorMessage(error, "그룹 생성에 실패했습니다.") }
  }
}

async function parseCompanyForm(
  formData: FormData,
  existing?: {
    uxSummaryFileUrl: string | null
    uxSummaryFileName: string | null
    uxDetailFileUrl: string | null
    uxDetailFileName: string | null
    uxImprovementFileUrl: string | null
    uxImprovementFileName: string | null
  }
) {
  const parsed = CompanyFieldsSchema.parse({
    groupId: getFormString(formData, "groupId"),
    uxClass: getFormString(formData, "uxClass"),
    name: getFormString(formData, "name"),
    ecommerceHomeUrl: getFormString(formData, "ecommerceHomeUrl"),
    signupUrl: getFormString(formData, "signupUrl"),
    loginId: getFormString(formData, "loginId"),
    loginPassword: getFormString(formData, "loginPassword"),
    downloadPrice: getFormString(formData, "downloadPrice"),
    improvementDownloadPrice: getFormString(formData, "improvementDownloadPrice"),
    isPublic: getFormBoolean(formData, "isPublic"),
    showOnHomepage: getFormBoolean(formData, "showOnHomepage"),
  })

  const group = await getUxGroupById(parsed.groupId)
  if (!group) {
    throw new Error("그룹을 찾을 수 없습니다.")
  }

  const summaryFile = getFormFile(formData, "uxSummaryFile")
  const detailFile = getFormFile(formData, "uxDetailFile")
  const improvementFile = getFormFile(formData, "uxImprovementFile")
  const detailReports = parseDetailReportsFromForm(formData)

  let uxSummaryFileUrl = existing?.uxSummaryFileUrl ?? null
  let uxSummaryFileName = existing?.uxSummaryFileName ?? null
  let uxDetailFileUrl = existing?.uxDetailFileUrl ?? null
  let uxDetailFileName = existing?.uxDetailFileName ?? null
  let uxImprovementFileUrl = existing?.uxImprovementFileUrl ?? null
  let uxImprovementFileName = existing?.uxImprovementFileName ?? null

  if (summaryFile) {
    const uploaded = await uploadReportFile(summaryFile, { allowHtml: true })
    uxSummaryFileUrl = uploaded.url
    uxSummaryFileName = uploaded.fileName
  }

  if (detailReports.length > 0) {
    uxDetailFileUrl = detailReports[0]?.fileUrl ?? null
    uxDetailFileName = detailReports[0]?.fileName ?? detailReports[0]?.reportName ?? null
  } else if (detailFile) {
    const uploaded = await uploadReportFile(detailFile)
    uxDetailFileUrl = uploaded.url
    uxDetailFileName = uploaded.fileName
    detailReports.push({
      reportName: uploaded.fileName,
      fileUrl: uploaded.url,
      fileName: uploaded.fileName,
      fileSize: uploaded.fileSize,
      sortOrder: 0,
    })
  }

  if (improvementFile) {
    const uploaded = await uploadReportFile(improvementFile)
    uxImprovementFileUrl = uploaded.url
    uxImprovementFileName = uploaded.fileName
  }

  if (!uxSummaryFileUrl) {
    throw new Error("UX 평가 요약 파일을 등록해주세요.")
  }
  if (!uxDetailFileUrl) {
    throw new Error("UX 평가 상세 보고서 파일을 등록해주세요.")
  }

  return {
    ...parsed,
    uxSummaryFileUrl,
    uxSummaryFileName,
    uxDetailFileUrl,
    uxDetailFileName,
    uxImprovementFileUrl,
    uxImprovementFileName,
    detailReports,
  }
}

export async function createCompanyAction(formData: FormData): Promise<ActionResult> {
  try {
    await requireAdmin()
    const input = await parseCompanyForm(formData)
    const created = await createUxCompany(input)
    if (created) {
      await replaceUxCompanyDetailReports(created.id, input.detailReports)
      revalidateAdminPaths(input.groupId)
      redirect(`/admin/groups/${input.groupId}`)
    }
    revalidateAdminPaths(input.groupId)
    return { success: false, message: "회사 생성에 실패했습니다." }
  } catch (error) {
    if (isNextRedirect(error)) {
      throw error
    }
    return { success: false, message: getErrorMessage(error, "회사 생성에 실패했습니다.") }
  }
}

export async function updateCompanyAction(
  companyId: number,
  formData: FormData
): Promise<ActionResult> {
  try {
    await requireAdmin()
    const groupId = Number(getFormString(formData, "groupId"))
    const existing = await getUxCompanyByIdAndGroupId(companyId, groupId)
    if (!existing) {
      return { success: false, message: "회사를 찾을 수 없습니다." }
    }

    const input = await parseCompanyForm(formData, existing)
    const existingReports = await getUxCompanyDetailReportsByCompanyId(companyId)
    const detailReports =
      input.detailReports.length > 0
        ? input.detailReports
        : existingReports.map((report, index) => ({
            reportName: report.reportName,
            fileUrl: report.fileUrl,
            fileName: report.fileName,
            fileSize: report.fileSize,
            sortOrder: index,
          }))
    await updateUxCompany(companyId, {
      ...input,
      uxDetailFileUrl: detailReports[0]?.fileUrl ?? input.uxDetailFileUrl,
      uxDetailFileName:
        detailReports[0]?.fileName ?? detailReports[0]?.reportName ?? input.uxDetailFileName,
    })
    await replaceUxCompanyDetailReports(companyId, detailReports)
    revalidateAdminPaths(input.groupId)
    revalidatePath(`/admin/groups/${input.groupId}/companies/${companyId}`)
    redirect(`/admin/groups/${input.groupId}`)
  } catch (error) {
    if (isNextRedirect(error)) {
      throw error
    }
    return { success: false, message: getErrorMessage(error, "회사 수정에 실패했습니다.") }
  }
}

const DeleteCompanyReportSchema = z.object({
  companyId: z.coerce.number().int().positive(),
  groupId: z.coerce.number().int().positive(),
  reportType: z.enum(["summary", "detail", "improvement"]),
  detailReportId: z.coerce.number().int().positive().optional(),
})

export async function uploadAdminReportFileAction(
  formData: FormData
): Promise<ActionResult & { url?: string; fileName?: string; fileSize?: number }> {
  try {
    await requireAdmin()
    const file = getFormFile(formData, "file")
    if (!file) {
      return { success: false, message: "업로드할 파일을 선택해주세요." }
    }

    const uploaded = await uploadReportFile(file)
    return {
      success: true,
      message: "파일을 업로드했습니다.",
      url: uploaded.url,
      fileName: uploaded.fileName,
      fileSize: uploaded.fileSize,
    }
  } catch (error) {
    return { success: false, message: getErrorMessage(error, "파일 업로드에 실패했습니다.") }
  }
}

export async function deleteUnsavedReportFileAction(fileUrl: string): Promise<ActionResult> {
  try {
    await requireAdmin()
    const parsedUrl = z.string().trim().url().parse(fileUrl)
    if (!isManagedReportBlobUrl(parsedUrl)) {
      return { success: false, message: "삭제할 수 없는 파일입니다." }
    }

    const [company, detailReport] = await Promise.all([
      getUxCompanyByFileUrl(parsedUrl),
      getUxCompanyDetailReportByFileUrl(parsedUrl),
    ])
    if (company || detailReport) {
      return { success: false, message: "이미 등록된 보고서는 이 방법으로 삭제할 수 없습니다." }
    }

    await deleteBlobFile(parsedUrl)
    return { success: true, message: "blob 스토리지에서 삭제되었습니다." }
  } catch (error) {
    return {
      success: false,
      message: getErrorMessage(error, "blob 스토리지에서 파일 삭제에 실패했습니다."),
    }
  }
}

export async function deleteCompanyReportFileAction(input: {
  companyId: number
  groupId: number
  reportType: "summary" | "detail" | "improvement"
  detailReportId?: number
}): Promise<ActionResult> {
  try {
    await requireAdmin()
    const parsed = DeleteCompanyReportSchema.parse(input)
    const company = await getUxCompanyByIdAndGroupId(parsed.companyId, parsed.groupId)
    if (!company) {
      return { success: false, message: "웹사이트를 찾을 수 없습니다." }
    }

    if (parsed.reportType === "summary") {
      if (!company.uxSummaryFileUrl) {
        return { success: false, message: "삭제할 요약 보고서가 없습니다." }
      }
      await deleteBlobFile(company.uxSummaryFileUrl)
      await updateUxCompanyReportFiles(company.id, {
        uxSummaryFileUrl: null,
        uxSummaryFileName: null,
      })
    } else if (parsed.reportType === "improvement") {
      if (!company.uxImprovementFileUrl) {
        return { success: false, message: "삭제할 개선 제안 보고서가 없습니다." }
      }
      await deleteBlobFile(company.uxImprovementFileUrl)
      await updateUxCompanyReportFiles(company.id, {
        uxImprovementFileUrl: null,
        uxImprovementFileName: null,
      })
    } else if (parsed.detailReportId) {
      const detailReport = await getUxCompanyDetailReportByIdAndCompanyId(
        parsed.detailReportId,
        company.id
      )
      if (!detailReport) {
        return { success: false, message: "삭제할 상세 보고서를 찾을 수 없습니다." }
      }
      await deleteBlobFile(detailReport.fileUrl)
      await deleteUxCompanyDetailReport(detailReport.id, company.id)
      const remaining = await getUxCompanyDetailReportsByCompanyId(company.id)
      await syncPrimaryDetailFile(
        company.id,
        remaining.map((report, index) => ({
          reportName: report.reportName,
          fileUrl: report.fileUrl,
          fileName: report.fileName,
          fileSize: report.fileSize,
          sortOrder: index,
        }))
      )
    } else {
      if (!company.uxDetailFileUrl) {
        return { success: false, message: "삭제할 상세 보고서가 없습니다." }
      }
      await deleteBlobFile(company.uxDetailFileUrl)
      const existingReports = await getUxCompanyDetailReportsByCompanyId(company.id)
      const matched = existingReports.find((report) => report.fileUrl === company.uxDetailFileUrl)
      if (matched) {
        await deleteUxCompanyDetailReport(matched.id, company.id)
      }
      const remaining = await getUxCompanyDetailReportsByCompanyId(company.id)
      await syncPrimaryDetailFile(
        company.id,
        remaining.map((report, index) => ({
          reportName: report.reportName,
          fileUrl: report.fileUrl,
          fileName: report.fileName,
          fileSize: report.fileSize,
          sortOrder: index,
        }))
      )
    }

    revalidateAdminPaths(parsed.groupId)
    revalidatePath(`/admin/groups/${parsed.groupId}/companies/${parsed.companyId}`)
    revalidatePath(`/ux-report/${parsed.companyId}`)
    return { success: true, message: "blob 스토리지에서 삭제되었습니다." }
  } catch (error) {
    return {
      success: false,
      message: getErrorMessage(error, "blob 스토리지에서 파일 삭제에 실패했습니다."),
    }
  }
}
