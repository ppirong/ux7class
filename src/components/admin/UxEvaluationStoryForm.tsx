"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { FileUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import UxStoryEditor from "@/components/admin/UxStoryEditor"
import type {
  ClientMajorCategoryManagementData,
  ClientUxEvaluationStoryEditData,
} from "@/lib/admin-dto-mappers"
import {
  createUxEvaluationStoryAction,
  importUxStoryHtmlAction,
  updateUxEvaluationStoryAction,
} from "@/app/actions/ux-story-admin-actions"

const NONE_VALUE = "none"

interface UxEvaluationStoryFormProps {
  categories: ClientMajorCategoryManagementData[]
  story?: ClientUxEvaluationStoryEditData
}

export default function UxEvaluationStoryForm({
  categories,
  story,
}: UxEvaluationStoryFormProps): React.ReactNode {
  const router = useRouter()
  const isEditMode = Boolean(story)
  const [title, setTitle] = useState(story?.title ?? "")
  const [majorCategoryId, setMajorCategoryId] = useState(
    story?.majorCategoryId ? String(story.majorCategoryId) : NONE_VALUE
  )
  const [midCategoryId, setMidCategoryId] = useState(
    story?.midCategoryId ? String(story.midCategoryId) : NONE_VALUE
  )
  const [content, setContent] = useState(story?.content || "<p></p>")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const htmlFileInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (!story) {
      return
    }
    setTitle(story.title)
    setMajorCategoryId(
      story.majorCategoryId ? String(story.majorCategoryId) : NONE_VALUE
    )
    setMidCategoryId(story.midCategoryId ? String(story.midCategoryId) : NONE_VALUE)
    setContent(story.content || "<p></p>")
  }, [story])

  const selectedMajor = useMemo(
    () => categories.find((category) => String(category.id) === majorCategoryId) ?? null,
    [categories, majorCategoryId]
  )
  const midCategories = selectedMajor?.midCategories ?? []

  const readHtmlFile = async (file: File): Promise<string> => {
    const buffer = await file.arrayBuffer()
    const utf8Text = new TextDecoder("utf-8").decode(buffer)
    const charsetMatch = utf8Text.match(/charset\s*=\s*["']?([a-zA-Z0-9_-]+)/i)
    const charset = charsetMatch?.[1]?.trim().toLowerCase() ?? "utf-8"
    if (charset === "utf-8" || charset === "utf8") {
      return utf8Text
    }

    try {
      return new TextDecoder(charset).decode(buffer)
    } catch {
      return utf8Text
    }
  }

  const handleImportHtmlFile = async (file: File): Promise<void> => {
    const fileName = file.name.toLowerCase()
    const isHtmlFile =
      fileName.endsWith(".html") ||
      fileName.endsWith(".htm") ||
      file.type === "text/html"
    if (!isHtmlFile) {
      toast.error("HTML 파일만 가져올 수 있습니다.")
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("HTML 파일 크기는 2MB를 초과할 수 없습니다.")
      return
    }

    const currentText = content
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ")
      .trim()
    if (currentText.length > 0) {
      const shouldReplace = window.confirm(
        "현재 작성 중인 스토리 내용을 HTML 파일 내용으로 바꿀까요?"
      )
      if (!shouldReplace) {
        return
      }
    }

    setIsImporting(true)
    try {
      const html = await readHtmlFile(file)
      const result = await importUxStoryHtmlAction(html)
      if (!result.success || !result.content) {
        toast.error(result.message)
        return
      }

      setContent(result.content)
      if (title.trim().length === 0 && result.title) {
        setTitle(result.title)
      }
      toast.success(result.message)
    } catch (error) {
      console.error("HTML 파일 가져오기 오류:", error)
      toast.error("HTML 파일을 가져오지 못했습니다.")
    } finally {
      setIsImporting(false)
    }
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    setIsSubmitting(true)
    try {
      const formData = new FormData()
      formData.set("title", title)
      formData.set("majorCategoryId", majorCategoryId)
      formData.set("midCategoryId", midCategoryId)
      formData.set("content", content)
      const result = story
        ? await updateUxEvaluationStoryAction(story.id, formData)
        : await createUxEvaluationStoryAction(formData)
      if (!result.success) {
        toast.error(result.message)
        return
      }
      toast.success(result.message)
      router.push("/admin?tab=stories")
    } catch (error) {
      console.error(isEditMode ? "스토리 수정 오류:" : "스토리 등록 오류:", error)
      toast.error(isEditMode ? "스토리 수정에 실패했습니다." : "스토리 등록에 실패했습니다.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="story-title">스토리 이름</Label>
        <Input
          id="story-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="스토리 이름을 입력하세요"
          maxLength={255}
          required
          className="text-white"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>대 카테고리</Label>
          <Select
            value={majorCategoryId}
            onValueChange={(nextValue: string) => {
              setMajorCategoryId(nextValue)
              setMidCategoryId(NONE_VALUE)
            }}
          >
            <SelectTrigger className="w-full bg-background/60 text-white">
              <SelectValue placeholder="대 카테고리" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE_VALUE}>선택 없음</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={String(category.id)}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>중 카테고리</Label>
          <Select
            value={midCategoryId}
            disabled={majorCategoryId === NONE_VALUE}
            onValueChange={(nextValue: string) => setMidCategoryId(nextValue)}
          >
            <SelectTrigger className="w-full bg-background/60 text-white">
              <SelectValue placeholder="중 카테고리" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE_VALUE}>선택 없음</SelectItem>
              {midCategories.map((category) => (
                <SelectItem key={category.id} value={String(category.id)}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Label>스토리 내용</Label>
          <Button
            type="button"
            variant="outline"
            disabled={isImporting}
            onClick={() => htmlFileInputRef.current?.click()}
          >
            <FileUp className="h-4 w-4" />
            {isImporting ? "HTML 가져오는 중..." : "HTML 파일 가져오기"}
          </Button>
        </div>
        <UxStoryEditor
          key={story ? `story-editor-${story.id}` : "story-editor-new"}
          value={content}
          onChange={setContent}
        />
        <input
          ref={htmlFileInputRef}
          type="file"
          accept=".html,.htm,text/html"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0]
            event.target.value = ""
            if (file) {
              void handleImportHtmlFile(file)
            }
          }}
        />
      </div>

      <div className="flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin?tab=stories")}
        >
          취소
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? isEditMode
              ? "수정 중..."
              : "등록 중..."
            : isEditMode
              ? "스토리 수정하기"
              : "스토리 등록하기"}
        </Button>
      </div>
    </form>
  )
}
