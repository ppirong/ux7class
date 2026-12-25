"use client"

import { useLayoutEffect } from "react"
import { useRouter } from "next/navigation"
import {
  clearHomepageUxReportsScroll,
  clearUxReportViewRecords,
  consumeHomepageReturnPending,
  consumeHomepageVisitRefreshPending,
  isHomepageReturnPending,
  readHomepageUxReportsScroll,
  saveHomepageReturnPath,
  saveHomepageUxReportsScroll,
} from "@/lib/homepage-ux-state"

export { saveHomepageUxReportsScroll }

interface HomepageUxReportsScrollKeeperProps {
  majorCategoryId: number | null
  midCategoryId: number | null
  sort: string
}

function isHomepagePath(): boolean {
  return window.location.pathname === "/"
}

function restoreScroll(scrollY: number): void {
  if (!isHomepagePath()) {
    return
  }
  window.scrollTo(0, scrollY)
}

export default function HomepageUxReportsScrollKeeper({
  majorCategoryId,
  midCategoryId,
  sort,
}: HomepageUxReportsScrollKeeperProps) {
  const router = useRouter()

  useLayoutEffect(() => {
    if (!isHomepagePath()) {
      return
    }

    saveHomepageReturnPath(`${window.location.pathname}${window.location.search}`)
    clearUxReportViewRecords()

    const refreshVisitCountsIfNeeded = (): void => {
      if (consumeHomepageVisitRefreshPending()) {
        router.refresh()
      }
    }

    refreshVisitCountsIfNeeded()

    const shouldRestore =
      isHomepageReturnPending() || readHomepageUxReportsScroll() !== null
    if (!shouldRestore) {
      return
    }

    const scrollY = readHomepageUxReportsScroll()
    if (scrollY === null) {
      consumeHomepageReturnPending()
      return
    }

    restoreScroll(scrollY)

    const frameIds: number[] = []
    const timeoutIds: number[] = []

    const restoreAgain = (): void => {
      restoreScroll(scrollY)
    }

    frameIds.push(window.requestAnimationFrame(restoreAgain))
    timeoutIds.push(window.setTimeout(restoreAgain, 50))
    timeoutIds.push(window.setTimeout(restoreAgain, 150))
    timeoutIds.push(window.setTimeout(restoreAgain, 300))
    timeoutIds.push(window.setTimeout(restoreAgain, 600))
    timeoutIds.push(
      window.setTimeout(() => {
        restoreAgain()
        const latestScroll = readHomepageUxReportsScroll()
        if (latestScroll === scrollY) {
          consumeHomepageReturnPending()
          clearHomepageUxReportsScroll()
        }
      }, 1000)
    )

    const handlePageShow = (): void => {
      restoreAgain()
      refreshVisitCountsIfNeeded()
    }
    window.addEventListener("pageshow", handlePageShow)
    window.addEventListener("popstate", handlePageShow)

    return () => {
      for (const frameId of frameIds) {
        window.cancelAnimationFrame(frameId)
      }
      for (const timeoutId of timeoutIds) {
        window.clearTimeout(timeoutId)
      }
      window.removeEventListener("pageshow", handlePageShow)
      window.removeEventListener("popstate", handlePageShow)
    }
  }, [majorCategoryId, midCategoryId, router, sort])

  return null
}
