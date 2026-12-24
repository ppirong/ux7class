"use client"

import SortSelect from "@/components/admin/SortSelect"
import { saveStoryPreferencesAction } from "@/app/actions/ux-story-preference-actions"
import {
  parseStorySort,
  type StorySortValue,
} from "@/lib/ux-class-defaults"

interface UxEvaluationStorySortSelectProps {
  value: StorySortValue
  options: readonly { value: string; label: string }[]
  majorCategoryId: number | null
  midCategoryId: number | null
}

export default function UxEvaluationStorySortSelect({
  value,
  options,
  majorCategoryId,
  midCategoryId,
}: UxEvaluationStorySortSelectProps) {
  const extraParams: Record<string, string> = {}
  if (majorCategoryId) {
    extraParams.major = String(majorCategoryId)
  }
  if (midCategoryId) {
    extraParams.mid = String(midCategoryId)
  }

  return (
    <SortSelect
      value={value}
      options={options}
      pathname="/ux-evaluation-stories"
      paramName="sort"
      extraParams={extraParams}
      onBeforeChange={async (nextValue: string) => {
        try {
          await saveStoryPreferencesAction({
            sort: parseStorySort(nextValue),
            majorCategoryId,
            midCategoryId,
          })
        } catch (error) {
          console.error("UX 평가 스토리 정렬 저장 오류:", error)
        }
      }}
    />
  )
}
