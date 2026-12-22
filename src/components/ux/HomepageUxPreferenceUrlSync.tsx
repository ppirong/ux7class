"use client"

import { useEffect } from "react"
import {
  buildHomepageQuery,
  saveHomepageReturnPath,
} from "@/lib/homepage-ux-state"
import type { CompanySortValue } from "@/lib/ux-class-defaults"

interface HomepageUxPreferenceUrlSyncProps {
  sort: CompanySortValue
  majorCategoryId: number | null
  midCategoryId: number | null
}

export default function HomepageUxPreferenceUrlSync({
  sort,
  majorCategoryId,
  midCategoryId,
}: HomepageUxPreferenceUrlSyncProps) {
  useEffect(() => {
    const currentSearch = window.location.search
    if (currentSearch.length > 0) {
      saveHomepageReturnPath(`${window.location.pathname}${currentSearch}`)
      return
    }

    const nextPath = buildHomepageQuery({
      sort,
      majorCategoryId,
      midCategoryId,
    })
    window.history.replaceState(window.history.state, "", nextPath)
    saveHomepageReturnPath(nextPath)
  }, [sort, majorCategoryId, midCategoryId])

  return null
}
