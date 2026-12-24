"use client"

import React from "react"
import Image from "next/image"
import Link from "next/link"
import { Calendar, Eye } from "lucide-react"
import type { ClientUxEvaluationStoryCard } from "@/lib/dto-mappers"
import { buildUxStoryDetailQuery } from "@/lib/ux-story-state"
import type { StorySortValue } from "@/lib/ux-class-defaults"

interface UxEvaluationStoryCardProps {
  story: ClientUxEvaluationStoryCard
  sort: StorySortValue
  majorCategoryId: number | null
  midCategoryId: number | null
}

function formatStoryDate(value: string): string {
  return new Date(value).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
}

export default function UxEvaluationStoryCard({
  story,
  sort,
  majorCategoryId,
  midCategoryId,
}: UxEvaluationStoryCardProps): React.ReactNode {
  const href = buildUxStoryDetailQuery({
    storyId: story.id,
    sort,
    majorCategoryId,
    midCategoryId,
  })

  return (
    <Link
      href={href}
      prefetch
      className="group block h-full overflow-hidden rounded-2xl border border-gray-700/50 bg-gradient-to-br from-gray-900/95 to-gray-800/95 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-gray-500/60 hover:shadow-2xl"
    >
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-purple-600/30 via-blue-600/20 to-teal-600/30">
        {story.coverImageUrl ? (
          <Image
            src={story.coverImageUrl}
            alt={story.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="flex h-full items-end p-5">
            <span className="rounded-full bg-black/30 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur-sm">
              UX 평가 스토리
            </span>
          </div>
        )}
      </div>

      <div className="flex h-[calc(100%-12rem)] flex-col p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-gray-400">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {formatStoryDate(story.createdAt)}
          </span>
          {story.majorCategoryName ? (
            <span className="rounded-full bg-purple-500/15 px-2.5 py-1 font-medium text-purple-300">
              {story.majorCategoryName}
            </span>
          ) : null}
          {story.midCategoryName ? (
            <span className="rounded-full bg-blue-500/15 px-2.5 py-1 font-medium text-blue-300">
              {story.midCategoryName}
            </span>
          ) : null}
        </div>

        <h3 className="mb-3 line-clamp-2 text-xl font-bold text-white transition-colors group-hover:text-purple-200">
          {story.title}
        </h3>

        <p className="mb-5 line-clamp-4 flex-1 text-sm leading-6 text-gray-300">
          {story.excerpt}
        </p>

        <div className="mt-auto flex items-center justify-between border-t border-gray-700/50 pt-4 text-sm text-gray-400">
          <span className="inline-flex items-center gap-1.5">
            <Eye className="h-4 w-4 text-blue-400" />
            조회 수 {story.viewCount.toLocaleString("ko-KR")}
          </span>
          <span className="font-medium text-purple-300">자세히 보기</span>
        </div>
      </div>
    </Link>
  )
}
