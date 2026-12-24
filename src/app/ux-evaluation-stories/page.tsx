import { redirect } from "next/navigation"
import BreadcrumbWrapper from "@/components/BreadcrumbWrapper"
import UxEvaluationStoryCard from "@/components/ux/UxEvaluationStoryCard"
import UxEvaluationStoryCategoryFilters from "@/components/ux/UxEvaluationStoryCategoryFilters"
import UxEvaluationStorySortSelect from "@/components/ux/UxEvaluationStorySortSelect"
import { getUxEvaluationStories } from "@/db/queries/ux-evaluation-stories"
import { getStoryPreferencesByUserId } from "@/db/queries/ux-story-preferences"
import { getHomepageCategoryTree } from "@/db/queries/categories"
import {
  mapHomepageCategoryTreeForClient,
  mapUxEvaluationStoryCardsForClient,
} from "@/lib/dto-mappers"
import type { ClientHomepageMajorCategory } from "@/lib/dto-mappers"
import { defaultBreadcrumbItems } from "@/lib/breadcrumb-items"
import { getOptionalMemberId } from "@/lib/member-auth"
import {
  parseStorySort,
  STORY_SORT_OPTIONS,
} from "@/lib/ux-class-defaults"
import {
  buildUxStoryListQuery,
  parseStoryCategoryId,
} from "@/lib/ux-story-state"

export const dynamic = "force-dynamic"

export const metadata = {
  title: "UX 평가 스토리 - UX7CLASS",
  description:
    "UX 평가 기준, 같은 분야 웹사이트의 UX 비교 평가스토리 등 다양한 스토리를 제공합니다",
}

function resolveStoryCategoryFilters(
  categories: ClientHomepageMajorCategory[],
  majorValue: string | undefined,
  midValue: string | undefined
): { majorCategoryId: number | null; midCategoryId: number | null } {
  const majorCategoryId = parseStoryCategoryId(majorValue)
  const selectedMajor =
    categories.find((category) => category.id === majorCategoryId) ?? null

  if (!selectedMajor) {
    return { majorCategoryId: null, midCategoryId: null }
  }

  const midCategoryId = parseStoryCategoryId(midValue)
  const selectedMid =
    selectedMajor.midCategories.find((category) => category.id === midCategoryId) ??
    null

  return {
    majorCategoryId: selectedMajor.id,
    midCategoryId: selectedMid?.id ?? null,
  }
}

function hasExplicitStoryParams(params: {
  sort?: string
  major?: string
  mid?: string
}): boolean {
  return (
    params.sort !== undefined ||
    params.major !== undefined ||
    params.mid !== undefined
  )
}

export default async function UxEvaluationStoryListPage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string; major?: string; mid?: string }>
}) {
  const params = await searchParams
  const userId = await getOptionalMemberId()
  let sort = parseStorySort(params.sort)
  let majorValue = params.major
  let midValue = params.mid

  if (!hasExplicitStoryParams(params) && userId) {
    let savedRedirectPath: string | null = null
    try {
      const savedPreferences = await getStoryPreferencesByUserId(userId)
      if (savedPreferences) {
        sort = parseStorySort(savedPreferences.sort)
        const savedMajorCategoryId = savedPreferences.majorCategoryId
        const savedMidCategoryId = savedPreferences.midCategoryId
        majorValue = savedMajorCategoryId ? String(savedMajorCategoryId) : undefined
        midValue = savedMidCategoryId ? String(savedMidCategoryId) : undefined

        const shouldRestoreSavedQuery =
          sort !== "createdAt" ||
          savedMajorCategoryId !== null ||
          savedMidCategoryId !== null
        if (shouldRestoreSavedQuery) {
          savedRedirectPath = buildUxStoryListQuery({
            sort,
            majorCategoryId: savedMajorCategoryId,
            midCategoryId: savedMidCategoryId,
          })
        }
      }
    } catch (error) {
      console.error("UX 평가 스토리 저장 설정 로딩 오류:", error)
    }

    if (savedRedirectPath) {
      redirect(savedRedirectPath)
    }
  }

  const [categoryTree, stories] = await Promise.all([
    getHomepageCategoryTree(),
    getUxEvaluationStories(sort),
  ])
  const categories = mapHomepageCategoryTreeForClient(categoryTree)
  const filters = resolveStoryCategoryFilters(categories, majorValue, midValue)
  const filteredStories = stories.filter((story) => {
    if (
      filters.majorCategoryId !== null &&
      story.majorCategoryId !== filters.majorCategoryId
    ) {
      return false
    }
    if (
      filters.midCategoryId !== null &&
      story.midCategoryId !== filters.midCategoryId
    ) {
      return false
    }
    return true
  })
  const clientStories = mapUxEvaluationStoryCardsForClient(filteredStories)
  const queryParams: Record<string, string> = { sort }
  if (filters.majorCategoryId) {
    queryParams.major = String(filters.majorCategoryId)
  }
  if (filters.midCategoryId) {
    queryParams.mid = String(filters.midCategoryId)
  }

  return (
    <BreadcrumbWrapper
      pageName="ux-evaluation-story-list"
      breadcrumbItem={defaultBreadcrumbItems.uxEvaluationStoryList(queryParams)}
    >
      <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e]">
        <section className="px-6 py-12">
          <div className="mx-auto max-w-7xl space-y-8">
            <div className="text-center">
              <h1 className="mb-4 text-3xl font-bold text-white md:text-4xl">
                UX 평가 스토리
              </h1>
              <p className="mx-auto max-w-2xl text-lg text-gray-400">
                UX 평가 기준, 같은 분야 웹사이트의 UX 비교 평가스토리 등 다양한 스토리를 제공합니다
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <UxEvaluationStoryCategoryFilters
                categories={categories}
                majorCategoryId={filters.majorCategoryId}
                midCategoryId={filters.midCategoryId}
                sort={sort}
              />
              <div className="sm:ml-auto">
                <UxEvaluationStorySortSelect
                  value={sort}
                  options={STORY_SORT_OPTIONS}
                  majorCategoryId={filters.majorCategoryId}
                  midCategoryId={filters.midCategoryId}
                />
              </div>
            </div>

            <p className="text-sm text-gray-300">
              전체 {stories.length.toLocaleString("ko-KR")}개 중{" "}
              {clientStories.length.toLocaleString("ko-KR")}개
            </p>

            {clientStories.length === 0 ? (
              <div className="rounded-xl border border-gray-700/50 bg-gray-900/50 px-6 py-12 text-center text-gray-400">
                등록된 UX 평가 스토리가 없습니다.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                {clientStories.map((story) => (
                  <UxEvaluationStoryCard
                    key={story.id}
                    story={story}
                    sort={sort}
                    majorCategoryId={filters.majorCategoryId}
                    midCategoryId={filters.midCategoryId}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </BreadcrumbWrapper>
  )
}
