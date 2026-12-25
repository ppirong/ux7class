"use client"

import React, { useEffect, useRef } from "react"
import { recordUxReportViewAction } from "@/app/actions/ux-report-view-actions"
import {
  hasUxReportViewRecorded,
  markUxReportViewRecorded,
} from "@/lib/homepage-ux-state"

interface UxReportViewTrackerProps {
  companyId: number
}

export default function UxReportViewTracker({
  companyId,
}: UxReportViewTrackerProps): null {
  const recordedCompanyIdRef = useRef<number | null>(null)

  useEffect(() => {
    if (recordedCompanyIdRef.current === companyId) {
      return
    }

    if (hasUxReportViewRecorded(companyId)) {
      recordedCompanyIdRef.current = companyId
      return
    }

    recordedCompanyIdRef.current = companyId
    markUxReportViewRecorded(companyId)
    void recordUxReportViewAction(companyId)
  }, [companyId])

  return null
}
