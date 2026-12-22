"use client"

import { useEffect } from "react"
import { markHomepageVisitRefreshPending } from "@/lib/homepage-ux-state"

export default function HomepageVisitRefreshMarker() {
  useEffect(() => {
    markHomepageVisitRefreshPending()
  }, [])

  return null
}
