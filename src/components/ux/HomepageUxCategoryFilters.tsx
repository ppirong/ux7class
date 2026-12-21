"use client"

import { useRouter } from "next/navigation"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { ClientHomepageMajorCategory } from "@/lib/dto-mappers"
import type { CompanySortValue } from "@/lib/ux-class-defaults"
import { saveHomepageUxReportsScroll } from "@/components/ux/HomepageUxReportsScrollKeeper"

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

function buildHomeQuery(params: {
  sort: CompanySortValue
  majorCategoryId: number | null
  midCategoryId: number | null
}): string {
  const searchParams = new URLSearchParams()
  searchParams.set("sort", params.sort)
  if (params.majorCategoryId) {
    searchParams.set("major", String(params.majorCategoryId))
  }
  if (params.midCategoryId) {
    searchParams.set("mid", String(params.midCategoryId))
  }
  return `/?${searchParams.toString()}`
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

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <Select
        value={majorCategoryId ? String(majorCategoryId) : ALL_VALUE}
        onValueChange={(nextValue: string) => {
          saveHomepageUxReportsScroll()
          router.push(
            buildHomeQuery({
              sort,
              majorCategoryId: parseSelectId(nextValue),
              midCategoryId: null,
            }),
            { scroll: false }
          )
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
            saveHomepageUxReportsScroll()
            router.push(
              buildHomeQuery({
                sort,
                majorCategoryId,
                midCategoryId: parseSelectId(nextValue),
              }),
              { scroll: false }
            )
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
