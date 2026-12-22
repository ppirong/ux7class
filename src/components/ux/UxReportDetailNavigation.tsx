"use client"

import React, { useCallback, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ChevronLeft, ChevronRight } from "lucide-react"
import type { ClientUxReportNavigation } from "@/lib/dto-mappers"
import type { CompanySortValue } from "@/lib/ux-class-defaults"
import { clearDetailOpenedFromHome } from "@/lib/homepage-ux-state"

interface UxReportDetailNavigationProps {
  navigation: ClientUxReportNavigation
  sort: CompanySortValue
}

export default function UxReportDetailNavigation({
  navigation,
  sort,
}: UxReportDetailNavigationProps): React.ReactNode {
  const router = useRouter()

  const navigateToReport = useCallback(
    (companyId: number): void => {
      clearDetailOpenedFromHome()
      window.scrollTo(0, 0)
      router.push(`/ux-report/${companyId}?sort=${sort}`, { scroll: true })
    },
    [router, sort]
  )

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent): void => {
      if (event.key === "ArrowLeft" && navigation.prevReport) {
        event.preventDefault()
        navigateToReport(navigation.prevReport.id)
      } else if (event.key === "ArrowRight" && navigation.nextReport) {
        event.preventDefault()
        navigateToReport(navigation.nextReport.id)
      }
    }

    window.addEventListener("keydown", handleKeyPress)
    return () => window.removeEventListener("keydown", handleKeyPress)
  }, [navigation, navigateToReport])

  if (navigation.totalCount <= 1) {
    return null
  }

  return (
    <>
      <div className="mb-8 hidden md:block">
        <div className="flex items-center justify-between bg-gradient-to-r from-gray-900/60 to-gray-800/60 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-4 md:p-6 shadow-2xl">
          <div className="flex-1">
            {navigation.prevReport ? (
              <button
                type="button"
                onClick={() => navigateToReport(navigation.prevReport!.id)}
                className="group flex items-center space-x-3 text-left w-full hover:bg-gray-800/50 rounded-xl p-3 transition-all duration-300 hover:scale-105"
              >
                <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center group-hover:shadow-lg group-hover:shadow-purple-500/25 transition-all duration-300">
                  <ChevronLeft className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-400 mb-1">이전 UX 평가 보고서</p>
                  <p className="text-sm font-medium text-white truncate group-hover:text-purple-300 transition-colors">
                    {navigation.prevReport.name}
                  </p>
                </div>
              </button>
            ) : (
              <div className="p-3">
                <div className="flex items-center space-x-3 opacity-30">
                  <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center">
                    <ChevronLeft className="w-5 h-5 text-gray-500" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">이전 UX 평가 보고서</p>
                    <p className="text-sm text-gray-500">첫 번째 UX 평가 보고서</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex-shrink-0 mx-4 md:mx-8">
            <div className="text-center">
              <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg">
                {navigation.currentIndex} / {navigation.totalCount}
              </div>
              <p className="text-xs text-gray-400 mt-2">UX 평가 보고서</p>
            </div>
          </div>

          <div className="flex-1">
            {navigation.nextReport ? (
              <button
                type="button"
                onClick={() => navigateToReport(navigation.nextReport!.id)}
                className="group flex items-center justify-end space-x-3 text-right w-full hover:bg-gray-800/50 rounded-xl p-3 transition-all duration-300 hover:scale-105"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-400 mb-1">다음 UX 평가 보고서</p>
                  <p className="text-sm font-medium text-white truncate group-hover:text-purple-300 transition-colors">
                    {navigation.nextReport.name}
                  </p>
                </div>
                <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center group-hover:shadow-lg group-hover:shadow-purple-500/25 transition-all duration-300">
                  <ChevronRight className="w-5 h-5 text-white" />
                </div>
              </button>
            ) : (
              <div className="p-3">
                <div className="flex items-center justify-end space-x-3 opacity-30">
                  <div>
                    <p className="text-xs text-gray-500">다음 UX 평가 보고서</p>
                    <p className="text-sm text-gray-500">마지막 UX 평가 보고서</p>
                  </div>
                  <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center">
                    <ChevronRight className="w-5 h-5 text-gray-500" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mb-6 md:hidden">
        <div className="bg-gradient-to-r from-gray-900/80 to-gray-800/80 backdrop-blur-sm border border-gray-700/50 rounded-xl p-3 shadow-xl">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() =>
                navigation.prevReport && navigateToReport(navigation.prevReport.id)
              }
              disabled={!navigation.prevReport}
              className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 ${
                navigation.prevReport
                  ? "bg-gradient-to-r from-purple-600 to-blue-600 hover:scale-110 hover:shadow-lg hover:shadow-purple-500/25"
                  : "bg-gray-600 opacity-30 cursor-not-allowed"
              }`}
            >
              <ChevronLeft className="w-5 h-5 text-white" />
            </button>

            <div className="flex-1 mx-3 text-center">
              <div className="bg-gradient-to-r from-purple-600/20 to-blue-600/20 border border-purple-500/30 rounded-lg px-3 py-1 mb-1">
                <span className="text-xs font-bold text-purple-300">
                  {navigation.currentIndex} / {navigation.totalCount}
                </span>
              </div>
              <p className="text-xs text-gray-400 truncate">UX 평가 보고서 탐색</p>
            </div>

            <button
              type="button"
              onClick={() =>
                navigation.nextReport && navigateToReport(navigation.nextReport.id)
              }
              disabled={!navigation.nextReport}
              className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 ${
                navigation.nextReport
                  ? "bg-gradient-to-r from-purple-600 to-blue-600 hover:scale-110 hover:shadow-lg hover:shadow-purple-500/25"
                  : "bg-gray-600 opacity-30 cursor-not-allowed"
              }`}
            >
              <ChevronRight className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </div>

      {navigation.prevReport ? (
        <button
          type="button"
          onClick={() => navigateToReport(navigation.prevReport!.id)}
          className="fixed left-4 top-1/2 transform -translate-y-1/2 z-40 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 rounded-full p-3 shadow-2xl hover:shadow-purple-500/25 transition-all duration-300 hover:scale-110 group hidden lg:flex items-center justify-center"
          title={`이전: ${navigation.prevReport.name}`}
        >
          <ChevronLeft className="w-6 h-6 text-white" />
          <div className="absolute left-full ml-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
            <div className="bg-gray-900 text-white text-sm rounded-lg px-3 py-2 shadow-xl border border-gray-700 max-w-48">
              <p className="text-xs text-gray-400 mb-1">이전 UX 평가 보고서</p>
              <p className="font-medium truncate">{navigation.prevReport.name}</p>
            </div>
          </div>
        </button>
      ) : null}

      {navigation.nextReport ? (
        <button
          type="button"
          onClick={() => navigateToReport(navigation.nextReport!.id)}
          className="fixed right-4 top-1/2 transform -translate-y-1/2 z-40 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 rounded-full p-3 shadow-2xl hover:shadow-purple-500/25 transition-all duration-300 hover:scale-110 group hidden lg:flex items-center justify-center"
          title={`다음: ${navigation.nextReport.name}`}
        >
          <ChevronRight className="w-6 h-6 text-white" />
          <div className="absolute right-full mr-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
            <div className="bg-gray-900 text-white text-sm rounded-lg px-3 py-2 shadow-xl border border-gray-700 max-w-48">
              <p className="text-xs text-gray-400 mb-1">다음 UX 평가 보고서</p>
              <p className="font-medium truncate">{navigation.nextReport.name}</p>
            </div>
          </div>
        </button>
      ) : null}
    </>
  )
}
