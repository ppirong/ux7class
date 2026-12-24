import React from "react"
import { notFound } from "next/navigation"
import { Calendar, Eye } from "lucide-react"
import BreadcrumbWrapper from "@/components/BreadcrumbWrapper"
import UxEvaluationStoryDetailNavigation from "@/components/ux/UxEvaluationStoryDetailNavigation"
import UxEvaluationStoryHtmlContent from "@/components/ux/UxEvaluationStoryHtmlContent"
import UxEvaluationStoryViewTracker from "@/components/ux/UxEvaluationStoryViewTracker"
import UxReportDetailScrollTop from "@/components/ux/UxReportDetailScrollTop"
import { Card, CardContent } from "@/components/ui/card"
import { getHomepageCategoryTree } from "@/db/queries/categories"
import {
  getUxEvaluationStoryById,
  getUxEvaluationStoryNavigation,
} from "@/db/queries/ux-evaluation-stories"
import { defaultBreadcrumbItems } from "@/lib/breadcrumb-items"
import {
  mapHomepageCategoryTreeForClient,
  mapUxEvaluationStoryDetailForClient,
  mapUxEvaluationStoryNavigationForClient,
} from "@/lib/dto-mappers"
import type { ClientHomepageMajorCategory } from "@/lib/dto-mappers"
import { parseStorySort } from "@/lib/ux-class-defaults"
import { parseStoryCategoryId } from "@/lib/ux-story-state"

export const dynamic = "force-dynamic"

function formatDisplayDate(value: string): string {
  return new Date(value).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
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

export default async function UxEvaluationStoryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ sort?: string; major?: string; mid?: string }>
}): Promise<React.ReactNode> {
  const { id } = await params
  const query = await searchParams
  const storyId = Number(id)
  const sort = parseStorySort(query.sort)

  if (!Number.isInteger(storyId) || storyId <= 0) {
    notFound()
  }

  const [story, categoryTree] = await Promise.all([
    getUxEvaluationStoryById(storyId),
    getHomepageCategoryTree(),
  ])
  if (!story) {
    notFound()
  }

  const categories = mapHomepageCategoryTreeForClient(categoryTree)
  const filters = resolveStoryCategoryFilters(categories, query.major, query.mid)
  const navigation = await getUxEvaluationStoryNavigation(story.id, sort, {
    majorCategoryId: filters.majorCategoryId,
    midCategoryId: filters.midCategoryId,
  })
  const clientStory = mapUxEvaluationStoryDetailForClient(story)
  const clientNavigation = mapUxEvaluationStoryNavigationForClient(navigation)
  const queryParams: Record<string, string> = { sort }
  if (filters.majorCategoryId) {
    queryParams.major = String(filters.majorCategoryId)
  }
  if (filters.midCategoryId) {
    queryParams.mid = String(filters.midCategoryId)
  }

  return (
    <BreadcrumbWrapper
      pageName="ux-evaluation-story-detail"
      breadcrumbItem={defaultBreadcrumbItems.uxEvaluationStoryDetail(
        clientStory.id,
        clientStory.title,
        queryParams
      )}
      enableTabTracking={false}
      className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] text-white"
    >
      <div className="mx-auto max-w-4xl px-4 py-6 md:px-6 md:py-8">
        <UxEvaluationStoryViewTracker storyId={clientStory.id} />
        <UxReportDetailScrollTop />
        <UxEvaluationStoryDetailNavigation
          navigation={clientNavigation}
          sort={sort}
          majorCategoryId={filters.majorCategoryId}
          midCategoryId={filters.midCategoryId}
        />

        <div className="mb-8">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {clientStory.majorCategoryName ? (
              <span className="rounded-full bg-purple-500/15 px-2.5 py-1 text-xs font-medium text-purple-300">
                {clientStory.majorCategoryName}
              </span>
            ) : null}
            {clientStory.midCategoryName ? (
              <span className="rounded-full bg-blue-500/15 px-2.5 py-1 text-xs font-medium text-blue-300">
                {clientStory.midCategoryName}
              </span>
            ) : null}
          </div>
          <h1 className="mb-4 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-3xl font-bold text-transparent md:text-4xl">
            {clientStory.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {formatDisplayDate(clientStory.createdAt)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye className="h-4 w-4" />
              조회 수 {clientStory.viewCount.toLocaleString("ko-KR")}
            </span>
          </div>
        </div>

        <Card className="border-gray-700/50 bg-gradient-to-br from-gray-900/95 to-gray-800/95 shadow-2xl">
          <CardContent className="px-6 py-8">
            <UxEvaluationStoryHtmlContent html={clientStory.content} />
          </CardContent>
        </Card>
      </div>
    </BreadcrumbWrapper>
  )
}
