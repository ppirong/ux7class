import type { CompanySortValue } from "@/lib/ux-class-defaults"

const SCROLL_KEY = "homepage-ux-reports-scroll-y"
const RETURN_PENDING_KEY = "homepage-ux-return-pending"
const HOME_PATH_KEY = "homepage-ux-return-path"
const FROM_HOME_KEY = "homepage-ux-detail-from-home"
const VISIT_REFRESH_KEY = "homepage-ux-visit-refresh"
const REPORT_VIEW_RECORD_PREFIX = "ux-report-view-recorded:"

export function buildHomepageQuery(params: {
  sort: CompanySortValue
  majorCategoryId: number | null
  midCategoryId: number | null
}): string {
  const searchParams = new URLSearchParams()
  searchParams.set("sort", params.sort)
  if (params.majorCategoryId) {
    searchParams.set("major", String(params.majorCategoryId))
  }
  if (params.midCategoryId) {
    searchParams.set("mid", String(params.midCategoryId))
  }
  return `/?${searchParams.toString()}`
}

export function saveHomepageUxReportsScroll(): void {
  if (typeof window === "undefined") {
    return
  }
  sessionStorage.setItem(SCROLL_KEY, String(window.scrollY))
}

export function readHomepageUxReportsScroll(): number | null {
  if (typeof window === "undefined") {
    return null
  }
  const saved = sessionStorage.getItem(SCROLL_KEY)
  if (saved === null) {
    return null
  }
  const scrollY = Number(saved)
  if (!Number.isFinite(scrollY)) {
    sessionStorage.removeItem(SCROLL_KEY)
    return null
  }
  return scrollY
}

export function clearHomepageUxReportsScroll(): void {
  if (typeof window === "undefined") {
    return
  }
  sessionStorage.removeItem(SCROLL_KEY)
}

export function markHomepageReturnPending(): void {
  if (typeof window === "undefined") {
    return
  }
  sessionStorage.setItem(RETURN_PENDING_KEY, "1")
}

export function consumeHomepageReturnPending(): boolean {
  if (typeof window === "undefined") {
    return false
  }
  const pending = sessionStorage.getItem(RETURN_PENDING_KEY) === "1"
  sessionStorage.removeItem(RETURN_PENDING_KEY)
  return pending
}

export function isHomepageReturnPending(): boolean {
  if (typeof window === "undefined") {
    return false
  }
  return sessionStorage.getItem(RETURN_PENDING_KEY) === "1"
}

export function saveHomepageReturnPath(path: string): void {
  if (typeof window === "undefined") {
    return
  }
  sessionStorage.setItem(HOME_PATH_KEY, path)
}

export function getHomepageReturnPath(): string | null {
  if (typeof window === "undefined") {
    return null
  }
  return sessionStorage.getItem(HOME_PATH_KEY)
}

export function markDetailOpenedFromHome(): void {
  if (typeof window === "undefined") {
    return
  }
  sessionStorage.setItem(FROM_HOME_KEY, "1")
}

export function clearDetailOpenedFromHome(): void {
  if (typeof window === "undefined") {
    return
  }
  sessionStorage.removeItem(FROM_HOME_KEY)
}

export function wasDetailOpenedFromHome(): boolean {
  if (typeof window === "undefined") {
    return false
  }
  return sessionStorage.getItem(FROM_HOME_KEY) === "1"
}

export function markHomepageVisitRefreshPending(): void {
  if (typeof window === "undefined") {
    return
  }
  sessionStorage.setItem(VISIT_REFRESH_KEY, "1")
}

export function consumeHomepageVisitRefreshPending(): boolean {
  if (typeof window === "undefined") {
    return false
  }
  const pending = sessionStorage.getItem(VISIT_REFRESH_KEY) === "1"
  sessionStorage.removeItem(VISIT_REFRESH_KEY)
  return pending
}

function getUxReportViewRecordKey(companyId: number): string {
  return `${REPORT_VIEW_RECORD_PREFIX}${companyId}`
}

export function hasUxReportViewRecorded(companyId: number): boolean {
  if (typeof window === "undefined") {
    return false
  }
  return sessionStorage.getItem(getUxReportViewRecordKey(companyId)) === "1"
}

export function markUxReportViewRecorded(companyId: number): void {
  if (typeof window === "undefined") {
    return
  }
  sessionStorage.setItem(getUxReportViewRecordKey(companyId), "1")
}

export function clearUxReportViewRecords(): void {
  if (typeof window === "undefined") {
    return
  }

  const keysToRemove: string[] = []
  for (let index = 0; index < sessionStorage.length; index += 1) {
    const key = sessionStorage.key(index)
    if (key?.startsWith(REPORT_VIEW_RECORD_PREFIX)) {
      keysToRemove.push(key)
    }
  }

  for (const key of keysToRemove) {
    sessionStorage.removeItem(key)
  }
}

export function prepareHomepageDetailNavigation(): void {
  saveHomepageUxReportsScroll()
  saveHomepageReturnPath(`${window.location.pathname}${window.location.search}`)
  markDetailOpenedFromHome()
  markHomepageReturnPending()
  markHomepageVisitRefreshPending()
}
