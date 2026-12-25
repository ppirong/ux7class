"use server"

import { z } from "zod"
import { revalidatePath } from "next/cache"
import { put } from "@vercel/blob"
import { v4 as uuidv4 } from "uuid"
import { requireAdmin } from "@/lib/admin-auth"
import { getMajorCategoryById, getMidCategoryById } from "@/db/queries/categories"
import {
  createUxEvaluationStory,
  getUxEvaluationStoryById,
  updateUxEvaluationStory,
} from "@/db/queries/ux-evaluation-stories"
import {
  prepareImportedStoryHtml,
  sanitizeStoryHtml,
  storyHtmlToPlainText,
} from "@/lib/ux-story-html"

const OptionalCategoryIdSchema = z.union([
  z.literal("none"),
  z.literal(""),
  z.null(),
  z.coerce.number().int().positive(),
])

const CreateStorySchema = z.object({
  title: z.string().trim().min(1, "스토리 이름을 입력해주세요.").max(255),
  majorCategoryId: OptionalCategoryIdSchema.transform((value) =>
    value === "none" || value === "" || value === null ? null : value
  ),
  midCategoryId: OptionalCategoryIdSchema.transform((value) =>
    value === "none" || value === "" || value === null ? null : value
  ),
  content: z.string().trim().min(1, "스토리 내용을 입력해주세요."),
})

const UpdateStorySchema = CreateStorySchema.extend({
  id: z.coerce.number().int().positive(),
})

export interface StoryActionResult {
  success: boolean
  message: string
  url?: string
  id?: number
}

export interface StoryHtmlImportResult {
  success: boolean
  message: string
  content?: string
  title?: string | null
}

const ImportStoryHtmlSchema = z.object({
  html: z.string().trim().min(1, "HTML 파일 내용이 비어 있습니다."),
})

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

function parseStoryForm(formData: FormData) {
  return CreateStorySchema.parse({
    title: getFormString(formData, "title"),
    majorCategoryId: getFormString(formData, "majorCategoryId") || "none",
    midCategoryId: getFormString(formData, "midCategoryId") || "none",
    content: getFormString(formData, "content"),
  })
}

function getSanitizedStoryContent(content: string): string {
  const sanitizedContent = sanitizeStoryHtml(content)
  if (
    storyHtmlToPlainText(sanitizedContent).length === 0 &&
    !sanitizedContent.includes("<img") &&
    !sanitizedContent.includes("<video") &&
    !sanitizedContent.includes("<iframe")
  ) {
    throw new Error("스토리 내용을 입력해주세요.")
  }
  return sanitizedContent
}

async function resolveStoryCategories(
  majorCategoryId: number | null,
  midCategoryId: number | null
): Promise<{ majorCategoryId: number | null; midCategoryId: number | null }> {
  if (!majorCategoryId) {
    return { majorCategoryId: null, midCategoryId: null }
  }

  const major = await getMajorCategoryById(majorCategoryId)
  if (!major) {
    throw new Error("선택한 대 카테고리를 찾을 수 없습니다.")
  }

  if (!midCategoryId) {
    return { majorCategoryId: major.id, midCategoryId: null }
  }

  const mid = await getMidCategoryById(midCategoryId)
  if (!mid || mid.majorCategoryId !== major.id) {
    throw new Error("선택한 중 카테고리가 대 카테고리와 일치하지 않습니다.")
  }

  return { majorCategoryId: major.id, midCategoryId: mid.id }
}

export async function createUxEvaluationStoryAction(
  formData: FormData
): Promise<StoryActionResult> {
  await requireAdmin()

  try {
    const parsed = parseStoryForm(formData)
    const sanitizedContent = getSanitizedStoryContent(parsed.content)

    const categories = await resolveStoryCategories(
      parsed.majorCategoryId,
      parsed.midCategoryId
    )

    const created = await createUxEvaluationStory({
      title: parsed.title,
      content: sanitizedContent,
      majorCategoryId: categories.majorCategoryId,
      midCategoryId: categories.midCategoryId,
    })

    if (!created) {
      throw new Error("스토리 등록에 실패했습니다.")
    }

    revalidatePath("/admin")
    revalidatePath("/ux-evaluation-stories")
    return {
      success: true,
      message: "스토리를 등록했습니다.",
      id: created.id,
    }
  } catch (error) {
    return {
      success: false,
      message: getErrorMessage(error, "스토리 등록에 실패했습니다."),
    }
  }
}

export async function updateUxEvaluationStoryAction(
  storyId: number,
  formData: FormData
): Promise<StoryActionResult> {
  await requireAdmin()

  try {
    const parsed = UpdateStorySchema.parse({
      id: storyId,
      title: getFormString(formData, "title"),
      majorCategoryId: getFormString(formData, "majorCategoryId") || "none",
      midCategoryId: getFormString(formData, "midCategoryId") || "none",
      content: getFormString(formData, "content"),
    })

    const existing = await getUxEvaluationStoryById(parsed.id)
    if (!existing) {
      throw new Error("수정할 스토리를 찾을 수 없습니다.")
    }

    const sanitizedContent = getSanitizedStoryContent(parsed.content)
    const categories = await resolveStoryCategories(
      parsed.majorCategoryId,
      parsed.midCategoryId
    )

    const updated = await updateUxEvaluationStory(parsed.id, {
      title: parsed.title,
      content: sanitizedContent,
      majorCategoryId: categories.majorCategoryId,
      midCategoryId: categories.midCategoryId,
    })

    if (!updated) {
      throw new Error("스토리 수정에 실패했습니다.")
    }

    revalidatePath("/admin")
    revalidatePath("/ux-evaluation-stories")
    revalidatePath(`/ux-evaluation-stories/${parsed.id}`)
    revalidatePath(`/admin/stories/${parsed.id}`)
    return {
      success: true,
      message: "스토리를 수정했습니다.",
      id: updated.id,
    }
  } catch (error) {
    return {
      success: false,
      message: getErrorMessage(error, "스토리 수정에 실패했습니다."),
    }
  }
}

export async function importUxStoryHtmlAction(
  html: string
): Promise<StoryHtmlImportResult> {
  await requireAdmin()

  try {
    const parsed = ImportStoryHtmlSchema.parse({ html })
    if (parsed.html.length > 2_000_000) {
      throw new Error("HTML 파일 크기는 2MB를 초과할 수 없습니다.")
    }

    const imported = prepareImportedStoryHtml(parsed.html)
    const hasText = storyHtmlToPlainText(imported.content).length > 0
    const hasMedia =
      imported.content.includes("<img") ||
      imported.content.includes("<video") ||
      imported.content.includes("<iframe")

    if (!hasText && !hasMedia) {
      throw new Error("HTML 파일에서 가져올 스토리 내용을 찾지 못했습니다.")
    }

    return {
      success: true,
      message: "HTML 파일 내용을 가져왔습니다.",
      content: imported.content,
      title: imported.title,
    }
  } catch (error) {
    return {
      success: false,
      message: getErrorMessage(error, "HTML 파일을 가져오지 못했습니다."),
    }
  }
}

export async function uploadUxStoryMediaAction(
  formData: FormData
): Promise<StoryActionResult> {
  await requireAdmin()

  try {
    const fileValue = formData.get("file")
    if (!(fileValue instanceof File) || fileValue.size <= 0) {
      throw new Error("업로드할 파일을 선택해주세요.")
    }

    const maxSize = 20 * 1024 * 1024
    if (fileValue.size > maxSize) {
      throw new Error("파일 크기는 20MB를 초과할 수 없습니다.")
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "video/mp4",
      "video/webm",
      "video/quicktime",
    ]
    if (fileValue.type && !allowedTypes.includes(fileValue.type)) {
      throw new Error("이미지 또는 동영상 파일만 업로드할 수 있습니다.")
    }

    const extension = fileValue.name.split(".").pop() || "bin"
    const uniqueFileName = `ux-stories/${uuidv4()}.${extension}`
    const blob = await put(uniqueFileName, fileValue, {
      access: "public",
      contentType: fileValue.type || "application/octet-stream",
    })

    return {
      success: true,
      message: "파일을 업로드했습니다.",
      url: blob.url,
    }
  } catch (error) {
    return {
      success: false,
      message: getErrorMessage(error, "파일 업로드에 실패했습니다."),
    }
  }
}
