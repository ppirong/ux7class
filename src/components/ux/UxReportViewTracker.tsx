"use client"

import { useEffect, useRef } from "react"
import { recordUxReportViewAction } from "@/app/actions/ux-report-view-actions"

interface UxReportViewTrackerProps {
  companyId: number
}

const recentViewRecords = new Map<number, number>()
const DUPLICATE_VIEW_WINDOW_MS = 3000

export default function UxReportViewTracker({
  companyId,
}: UxReportViewTrackerProps): null {
  const recordedCompanyIdRef = useRef<number | null>(null)

  useEffect(() => {
    if (recordedCompanyIdRef.current === companyId) {
      return
    }

    const now = Date.now()
    const lastRecordedAt = recentViewRecords.get(companyId) ?? 0
    if (now - lastRecordedAt < DUPLICATE_VIEW_WINDOW_MS) {
      recordedCompanyIdRef.current = companyId
      return
    }

    recordedCompanyIdRef.current = companyId
    recentViewRecords.set(companyId, now)
    void recordUxReportViewAction(companyId)
  }, [companyId])

  return null
}
