"use client"

import { useRouter } from "next/navigation"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { saveHomepagePreferencesAction } from "@/app/actions/ux-homepage-preference-actions"
import type { ClientHomepageMajorCategory } from "@/lib/dto-mappers"
import type { CompanySortValue } from "@/lib/ux-class-defaults"
import {
  buildHomepageQuery,
  saveHomepageUxReportsScroll,
} from "@/lib/homepage-ux-state"

const ALL_VALUE = "all"

interface HomepageUxCategoryFiltersProps {
  categories: ClientHomepageMajorCategory[]
  majorCategoryId: number | null
  midCategoryId: number | null
  sort: CompanySortValue
}

function parseSelectId(value: string): number | null {
  if (value === ALL_VALUE) {
    return null
  }
  const parsed = Number(value)
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return null
  }
  return parsed
}

export default function HomepageUxCategoryFilters({
  categories,
  majorCategoryId,
  midCategoryId,
  sort,
}: HomepageUxCategoryFiltersProps) {
  const router = useRouter()
  const selectedMajor =
    categories.find((category) => category.id === majorCategoryId) ?? null
  const midCategories = selectedMajor?.midCategories ?? []
  const showMidCategory = selectedMajor === null || midCategories.length > 0
  const midSelectDisabled = selectedMajor === null

  const navigateWithFilters = async (
    nextMajorCategoryId: number | null,
    nextMidCategoryId: number | null
  ): Promise<void> => {
    saveHomepageUxReportsScroll()
    try {
      await saveHomepagePreferencesAction({
        sort,
        majorCategoryId: nextMajorCategoryId,
        midCategoryId: nextMidCategoryId,
      })
    } catch (error) {
      console.error("홈 페이지 필터 저장 오류:", error)
    }
    router.push(
      buildHomepageQuery({
        sort,
        majorCategoryId: nextMajorCategoryId,
        midCategoryId: nextMidCategoryId,
      }),
      { scroll: false }
    )
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <Select
        value={majorCategoryId ? String(majorCategoryId) : ALL_VALUE}
        onValueChange={(nextValue: string) => {
          void navigateWithFilters(parseSelectId(nextValue), null)
        }}
      >
        <SelectTrigger className="w-[220px] bg-background/60">
          <SelectValue placeholder="대 카테고리" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_VALUE}>대 카테고리 전체</SelectItem>
          {categories.map((category) => (
            <SelectItem key={category.id} value={String(category.id)}>
              {category.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {showMidCategory ? (
        <Select
          value={midCategoryId ? String(midCategoryId) : ALL_VALUE}
          disabled={midSelectDisabled}
          onValueChange={(nextValue: string) => {
            void navigateWithFilters(majorCategoryId, parseSelectId(nextValue))
          }}
        >
          <SelectTrigger className="w-[220px] bg-background/60">
            <SelectValue placeholder="중 카테고리" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>중 카테고리 전체</SelectItem>
            {midCategories.map((category) => (
              <SelectItem key={category.id} value={String(category.id)}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : null}
    </div>
  )
}
