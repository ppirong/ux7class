import type { StorySortValue } from "@/lib/ux-class-defaults"

export function buildUxStoryListQuery(params: {
  sort: StorySortValue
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
  return `/ux-evaluation-stories?${searchParams.toString()}`
}

export function buildUxStoryDetailQuery(params: {
  storyId: number
  sort: StorySortValue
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
  return `/ux-evaluation-stories/${params.storyId}?${searchParams.toString()}`
}

export function parseStoryCategoryId(value: string | undefined): number | null {
  if (!value) {
    return null
  }
  const parsed = Number(value)
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return null
  }
  return parsed
}
