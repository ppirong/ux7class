"use server"

import { z } from "zod"
import { revalidatePath, revalidateTag } from "next/cache"
import { HOMEPAGE_PUBLIC_CACHE_TAG } from "@/lib/homepage-cache"
import { redirect } from "next/navigation"
import { put } from "@vercel/blob"
import { v4 as uuidv4 } from "uuid"
import { requireAdmin } from "@/lib/admin-auth"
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
  getUxCompanyByIdAndGroupId,
  updateUxCompany,
} from "@/db/queries/ux-companies"

const CategoryNameSchema = z.object({
  name: z.string().trim().min(1, "이름을 입력해주세요.").max(100),
})

const CreateGroupSchema = z.object({
  name: z.string().trim().min(1, "그룹 이름을 입력해주세요.").max(255),
  majorCategoryId: z.coerce.number().int().positive(),
  midCategoryId: z.union([z.coerce.number().int().positive(), z.null()]),
})

const CompanyFieldsSchema = z.object({
  groupId: z.coerce.number().int().positive(),
  uxClass: z.coerce.number().int().min(1).max(7),
  name: z.string().trim().min(1, "회사 이름을 입력해주세요.").max(255),
  ecommerceHomeUrl: z.string().trim().url("이커머스 홈 페이지 링크가 올바르지 않습니다."),
  signupUrl: z.string().trim().url("회원가입 페이지 링크가 올바르지 않습니다."),
  loginId: z.string().trim().min(1, "로그인 ID를 입력해주세요.").max(255),
  loginPassword: z.string().min(1, "로그인 비밀번호를 입력해주세요.").max(255),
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

async function uploadReportFile(file: File): Promise<{ url: string; fileName: string }> {
  const maxSize = 10 * 1024 * 1024
  if (file.size > maxSize) {
    throw new Error("파일 크기는 10MB를 초과할 수 없습니다.")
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

  if (file.type && !allowedTypes.includes(file.type)) {
    throw new Error("PDF, Word, 한글, 이미지 파일만 업로드할 수 있습니다.")
  }

  const extension = file.name.split(".").pop() || "bin"
  const uniqueFileName = `ux-reports/${uuidv4()}.${extension}`
  const blob = await put(uniqueFileName, file, {
    access: "public",
    contentType: file.type || "application/octet-stream",
  })

  return { url: blob.url, fileName: file.name }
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

  let uxSummaryFileUrl = existing?.uxSummaryFileUrl ?? null
  let uxSummaryFileName = existing?.uxSummaryFileName ?? null
  let uxDetailFileUrl = existing?.uxDetailFileUrl ?? null
  let uxDetailFileName = existing?.uxDetailFileName ?? null
  let uxImprovementFileUrl = existing?.uxImprovementFileUrl ?? null
  let uxImprovementFileName = existing?.uxImprovementFileName ?? null

  if (summaryFile) {
    const uploaded = await uploadReportFile(summaryFile)
    uxSummaryFileUrl = uploaded.url
    uxSummaryFileName = uploaded.fileName
  }

  if (detailFile) {
    const uploaded = await uploadReportFile(detailFile)
    uxDetailFileUrl = uploaded.url
    uxDetailFileName = uploaded.fileName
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
  }
}

export async function createCompanyAction(formData: FormData): Promise<ActionResult> {
  try {
    await requireAdmin()
    const input = await parseCompanyForm(formData)
    const created = await createUxCompany(input)
    revalidateAdminPaths(input.groupId)
    if (created) {
      redirect(`/admin/groups/${input.groupId}`)
    }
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
    await updateUxCompany(companyId, input)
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
