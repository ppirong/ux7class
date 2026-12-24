"use client"

import React, { useCallback, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ChevronLeft, ChevronRight } from "lucide-react"
import type { ClientUxEvaluationStoryNavigation } from "@/lib/dto-mappers"
import type { StorySortValue } from "@/lib/ux-class-defaults"
import { buildUxStoryDetailQuery } from "@/lib/ux-story-state"

interface UxEvaluationStoryDetailNavigationProps {
  navigation: ClientUxEvaluationStoryNavigation
  sort: StorySortValue
  majorCategoryId: number | null
  midCategoryId: number | null
}

export default function UxEvaluationStoryDetailNavigation({
  navigation,
  sort,
  majorCategoryId,
  midCategoryId,
}: UxEvaluationStoryDetailNavigationProps): React.ReactNode {
  const router = useRouter()

  const navigateToStory = useCallback(
    (storyId: number): void => {
      window.scrollTo(0, 0)
      router.push(
        buildUxStoryDetailQuery({
          storyId,
          sort,
          majorCategoryId,
          midCategoryId,
        }),
        { scroll: true }
      )
    },
    [router, sort, majorCategoryId, midCategoryId]
  )

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent): void => {
      if (event.key === "ArrowLeft" && navigation.prevStory) {
        event.preventDefault()
        navigateToStory(navigation.prevStory.id)
      } else if (event.key === "ArrowRight" && navigation.nextStory) {
        event.preventDefault()
        navigateToStory(navigation.nextStory.id)
      }
    }

    window.addEventListener("keydown", handleKeyPress)
    return () => window.removeEventListener("keydown", handleKeyPress)
  }, [navigation, navigateToStory])

  if (navigation.totalCount <= 1) {
    return null
  }

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between rounded-2xl border border-gray-700/50 bg-gradient-to-r from-gray-900/60 to-gray-800/60 p-4 shadow-2xl backdrop-blur-sm md:p-6">
        <div className="flex-1">
          {navigation.prevStory ? (
            <button
              type="button"
              onClick={() => navigateToStory(navigation.prevStory!.id)}
              className="group flex w-full items-center space-x-3 rounded-xl p-3 text-left transition-all duration-300 hover:scale-105 hover:bg-gray-800/50"
            >
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-purple-600 to-blue-600">
                <ChevronLeft className="h-5 w-5 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="mb-1 text-xs text-gray-400">이전 스토리</p>
                <p className="truncate text-sm font-medium text-white transition-colors group-hover:text-purple-300">
                  {navigation.prevStory.title}
                </p>
              </div>
            </button>
          ) : (
            <div className="p-3 opacity-30">
              <p className="text-xs text-gray-500">이전 스토리</p>
              <p className="text-sm text-gray-500">첫 번째 스토리</p>
            </div>
          )}
        </div>

        <div className="mx-4 flex-shrink-0 md:mx-8">
          <div className="rounded-full bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-2 text-xs font-bold text-white shadow-lg">
            {navigation.currentIndex} / {navigation.totalCount}
          </div>
        </div>

        <div className="flex-1">
          {navigation.nextStory ? (
            <button
              type="button"
              onClick={() => navigateToStory(navigation.nextStory!.id)}
              className="group flex w-full items-center justify-end space-x-3 rounded-xl p-3 text-right transition-all duration-300 hover:scale-105 hover:bg-gray-800/50"
            >
              <div className="min-w-0 flex-1">
                <p className="mb-1 text-xs text-gray-400">다음 스토리</p>
                <p className="truncate text-sm font-medium text-white transition-colors group-hover:text-purple-300">
                  {navigation.nextStory.title}
                </p>
              </div>
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-purple-600 to-blue-600">
                <ChevronRight className="h-5 w-5 text-white" />
              </div>
            </button>
          ) : (
            <div className="p-3 text-right opacity-30">
              <p className="text-xs text-gray-500">다음 스토리</p>
              <p className="text-sm text-gray-500">마지막 스토리</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
