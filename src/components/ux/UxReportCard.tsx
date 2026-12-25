"use client"

import React from "react"
import Link from "next/link"
import {
  ChevronRight,
  Download,
  Eye,
  FileText,
  Globe,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import type { ClientHomepageCompany } from "@/lib/dto-mappers"
import {
  formatUxClassLabel,
  hasUxClass,
  type CompanySortValue,
} from "@/lib/ux-class-defaults"
import navigationHistory from "@/lib/navigationHistory"
import { defaultBreadcrumbItems } from "@/lib/breadcrumb-items"
import { prepareHomepageDetailNavigation } from "@/lib/homepage-ux-state"

interface UxReportCardProps {
  company: ClientHomepageCompany
  sort: CompanySortValue
}

interface ReportListItem {
  key: string
  title: string
  fileName: string | null
  available: boolean
}

function getVisitedSiteLabel(visitCount: number): string | null {
  if (visitCount >= 2) {
    return `${visitCount}번 방문한 사이트`
  }
  if (visitCount === 1) {
    return "방문했던 사이트"
  }
  return null
}

export default function UxReportCard({
  company,
  sort,
}: UxReportCardProps): React.ReactNode {
  const visitedSiteLabel = getVisitedSiteLabel(company.visitCount)
  const isVisited = visitedSiteLabel !== null
  const detailPath = `/ux-report/${company.id}?sort=${sort}`

  const reportItems: ReportListItem[] = []

  if (company.hasSummaryFile) {
    reportItems.push({
      key: "summary",
      title: "요약 보고서",
      fileName: company.uxSummaryFileName,
      available: true,
    })
  }

  if (company.detailReports.length >= 2) {
    company.detailReports.forEach((report) => {
      reportItems.push({
        key: `detail-${report.id}`,
        title: report.reportName,
        fileName: report.fileName,
        available: true,
      })
    })
  } else if (company.hasDetailFile || company.detailReports.length === 1) {
    const detailReport = company.detailReports[0]
    reportItems.push({
      key: "detail",
      title: "상세 보고서",
      fileName: detailReport?.fileName ?? company.uxDetailFileName,
      available: true,
    })
  }

  if (company.hasImprovementFile) {
    reportItems.push({
      key: "improvement",
      title: "개선 제안 보고서",
      fileName: company.uxImprovementFileName,
      available: true,
    })
  }

  const handleDetailClick = (): void => {
    prepareHomepageDetailNavigation()
    const breadcrumb = defaultBreadcrumbItems.uxReportDetail(
      company.id,
      company.name,
      sort
    )

    navigationHistory.logPageVisit(
      "ux-report-detail",
      `/ux-report/${company.id}`,
      { sort },
      breadcrumb
    )
  }

  return (
    <Card
      id={`ux-company-${company.id}`}
      className={`bg-gradient-to-br from-gray-900/95 to-gray-800/95 hover:border-gray-600/50 transition-all duration-300 hover:scale-105 shadow-xl hover:shadow-2xl ${
        isVisited ? "border-emerald-400/70" : "border-gray-700/50"
      }`}
    >
      <CardContent className="p-6">
        {company.hasPaid || visitedSiteLabel ? (
          <div className="mb-3 flex flex-wrap gap-2">
            {company.hasPaid ? (
              <div className="inline-flex items-center rounded-full bg-blue-500/15 px-2.5 py-1 text-xs font-medium text-blue-300">
                결제한 사이트
              </div>
            ) : null}
            {visitedSiteLabel ? (
              <div className="inline-flex items-center rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-300">
                {visitedSiteLabel}
              </div>
            ) : null}
          </div>
        ) : null}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 p-1">
              <div className="w-full h-full rounded-full bg-gray-800 flex items-center justify-center">
                <Globe className="w-6 h-6 text-gray-400" />
              </div>
            </div>
            <div>
              <h3 className="text-lg font-bold text-white truncate max-w-[200px]">
                {company.name}
              </h3>
              <div className="text-sm text-gray-400">{company.categoryLabel}</div>
            </div>
          </div>

          {hasUxClass(company.uxClass) ? (
            <div className="bg-yellow-500/20 px-2 py-1 rounded-lg">
              <span className="text-sm font-medium text-yellow-400">
                {formatUxClassLabel(company.uxClass)}
              </span>
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex items-center space-x-2">
            <Eye className="w-4 h-4 text-blue-400" />
            <div>
              <div className="text-sm text-white font-medium">
                {company.viewCount.toLocaleString("ko-KR")}
              </div>
              <div className="text-xs text-gray-400">조회 수</div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Download className="w-4 h-4 text-green-400" />
            <div>
              <div className="text-sm text-white font-medium">
                {company.downloadCount.toLocaleString("ko-KR")}
              </div>
              <div className="text-xs text-gray-400">다운로드 수</div>
            </div>
          </div>
        </div>

        {reportItems.length > 0 ? (
          <div className="mb-4 p-3 bg-gradient-to-r from-purple-600/10 to-blue-600/10 rounded-lg border border-purple-500/20">
            <div className="flex items-center space-x-2 mb-3">
              <FileText className="w-4 h-4 text-purple-400" />
              <span className="text-sm font-medium text-purple-400">보고서 목록</span>
            </div>
            <div className="max-h-32 overflow-y-auto space-y-2 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-800 [&::-webkit-scrollbar-thumb]:bg-gray-600 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb:hover]:bg-gray-500">
              {reportItems.map((report) => (
                <div key={report.key} className="border-l-2 border-purple-400/30 pl-3 py-1">
                  <h4 className="text-sm font-medium text-white truncate">
                    {report.title}
                  </h4>
                  <div className="text-xs text-gray-400 mt-1 truncate">
                    {report.fileName ?? "등록된 파일"}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <Link
          href={detailPath}
          prefetch
          onClick={handleDetailClick}
          className="inline-flex w-full items-center justify-center bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white py-2 rounded-lg font-medium transition-all duration-200 hover:scale-[1.02] shadow-lg hover:shadow-xl"
        >
          상세 보기
          <ChevronRight className="w-4 h-4 ml-1" />
        </Link>
      </CardContent>
    </Card>
  )
}
