"use client"

import { useLayoutEffect } from "react"

function scrollDetailPageToTop(): void {
  window.scrollTo(0, 0)
}

export default function UxReportDetailScrollTop() {
  useLayoutEffect(() => {
    let cancelled = false
    let userInteracted = false

    const markUserInteracted = (): void => {
      userInteracted = true
    }

    const keepTopIfIdle = (): void => {
      if (cancelled || userInteracted) {
        return
      }
      scrollDetailPageToTop()
    }

    keepTopIfIdle()

    window.addEventListener("wheel", markUserInteracted, { passive: true })
    window.addEventListener("touchmove", markUserInteracted, { passive: true })
    window.addEventListener("keydown", markUserInteracted)

    const frameId = window.requestAnimationFrame(keepTopIfIdle)
    const timeoutIds = [
      window.setTimeout(keepTopIfIdle, 50),
      window.setTimeout(keepTopIfIdle, 150),
      window.setTimeout(keepTopIfIdle, 300),
      window.setTimeout(keepTopIfIdle, 600),
      window.setTimeout(keepTopIfIdle, 1000),
    ]

    return () => {
      cancelled = true
      window.cancelAnimationFrame(frameId)
      for (const timeoutId of timeoutIds) {
        window.clearTimeout(timeoutId)
      }
      window.removeEventListener("wheel", markUserInteracted)
      window.removeEventListener("touchmove", markUserInteracted)
      window.removeEventListener("keydown", markUserInteracted)
    }
  }, [])

  return null
}
