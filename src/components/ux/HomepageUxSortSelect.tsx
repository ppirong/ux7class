"use client"

import SortSelect from "@/components/admin/SortSelect"
import { saveHomepagePreferencesAction } from "@/app/actions/ux-homepage-preference-actions"
import { saveHomepageUxReportsScroll } from "@/lib/homepage-ux-state"
import {
  parseCompanySort,
  type CompanySortValue,
} from "@/lib/ux-class-defaults"

interface HomepageUxSortSelectProps {
  value: CompanySortValue
  options: readonly { value: string; label: string }[]
  majorCategoryId: number | null
  midCategoryId: number | null
}

export default function HomepageUxSortSelect({
  value,
  options,
  majorCategoryId,
  midCategoryId,
}: HomepageUxSortSelectProps) {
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
      pathname="/"
      paramName="sort"
      extraParams={extraParams}
      preserveScroll={true}
      onBeforeChange={async (nextValue: string) => {
        saveHomepageUxReportsScroll()
        try {
          await saveHomepagePreferencesAction({
            sort: parseCompanySort(nextValue),
            majorCategoryId,
            midCategoryId,
          })
        } catch (error) {
          console.error("홈 페이지 정렬 저장 오류:", error)
        }
      }}
    />
  )
}
