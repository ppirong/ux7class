"use client"

import { useLayoutEffect } from "react"

const STORAGE_KEY = "homepage-ux-reports-scroll-y"

export function saveHomepageUxReportsScroll(): void {
  sessionStorage.setItem(STORAGE_KEY, String(window.scrollY))
}

interface HomepageUxReportsScrollKeeperProps {
  majorCategoryId: number | null
  midCategoryId: number | null
}

export default function HomepageUxReportsScrollKeeper({
  majorCategoryId,
  midCategoryId,
}: HomepageUxReportsScrollKeeperProps) {
  useLayoutEffect(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY)
    if (saved === null) {
      return
    }

    const scrollY = Number(saved)
    if (!Number.isFinite(scrollY)) {
      sessionStorage.removeItem(STORAGE_KEY)
      return
    }

    const restoreScroll = (): void => {
      window.scrollTo(0, scrollY)
    }

    restoreScroll()
    const frameId = window.requestAnimationFrame(() => {
      restoreScroll()
      sessionStorage.removeItem(STORAGE_KEY)
    })

    return () => {
      window.cancelAnimationFrame(frameId)
    }
  }, [majorCategoryId, midCategoryId])

  return null
}
