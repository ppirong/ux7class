"use client"

import { useEffect, useRef } from "react"
import { recordUxStoryViewAction } from "@/app/actions/ux-story-view-actions"

interface UxEvaluationStoryViewTrackerProps {
  storyId: number
}

const recentViewRecords = new Map<number, number>()
const DUPLICATE_VIEW_WINDOW_MS = 3000

export default function UxEvaluationStoryViewTracker({
  storyId,
}: UxEvaluationStoryViewTrackerProps): null {
  const recordedStoryIdRef = useRef<number | null>(null)

  useEffect(() => {
    if (recordedStoryIdRef.current === storyId) {
      return
    }

    const now = Date.now()
    const lastRecordedAt = recentViewRecords.get(storyId) ?? 0
    if (now - lastRecordedAt < DUPLICATE_VIEW_WINDOW_MS) {
      recordedStoryIdRef.current = storyId
      return
    }

    recordedStoryIdRef.current = storyId
    recentViewRecords.set(storyId, now)
    void recordUxStoryViewAction(storyId)
  }, [storyId])

  return null
}
