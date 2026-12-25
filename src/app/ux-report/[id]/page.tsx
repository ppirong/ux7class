import React from "react"
import { notFound } from "next/navigation"
import { Calendar, Download, Eye } from "lucide-react"
import BreadcrumbWrapper from "@/components/BreadcrumbWrapper"
import PdfFullViewer from "@/components/ux/PdfFullViewer"
import UxReportDetailDownloads from "@/components/ux/UxReportDetailDownloads"
import UxReportDetailNavigation from "@/components/ux/UxReportDetailNavigation"
import UxReportDetailScrollTop from "@/components/ux/UxReportDetailScrollTop"
import HomepageVisitRefreshMarker from "@/components/ux/HomepageVisitRefreshMarker"
import UxReportViewTracker from "@/components/ux/UxReportViewTracker"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getHomepageUxCompanyById } from "@/db/queries/ux-companies"
import { getCachedHomepageUxReportNavigation } from "@/lib/homepage-cache"
import { getPaidReportTypesByUserAndCompany } from "@/db/queries/ux-payments"
import { getBlobHtmlContent } from "@/lib/blob-storage"
import { isHtmlReportFile } from "@/lib/report-file"
import { defaultBreadcrumbItems } from "@/lib/breadcrumb-items"
import {
  mapUxReportDetailFilesForClient,
  mapUxReportDetailForClient,
  mapUxReportNavigationForClient,
} from "@/lib/dto-mappers"
import { getUxCompanyDetailReportsByCompanyId } from "@/db/queries/ux-company-detail-reports"
import { getOptionalMemberId } from "@/lib/member-auth"
import {
  formatUxClassLabel,
  hasUxClass,
  parseCompanySort,
} from "@/lib/ux-class-defaults"

function formatDisplayDate(value: string): string {
  return new Date(value).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
}

export default async function UxReportDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ sort?: string }>
}): Promise<React.ReactNode> {
  const { id } = await params
  const query = await searchParams
  const companyId = Number(id)
  const sort = parseCompanySort(query.sort)

  if (!Number.isInteger(companyId) || companyId <= 0) {
    notFound()
  }

  const [company, userId] = await Promise.all([
    getHomepageUxCompanyById(companyId),
    getOptionalMemberId(),
  ])
  if (!company) {
    notFound()
  }

  const [paidReportTypes, navigation, detailReports] = await Promise.all([
    userId
      ? getPaidReportTypesByUserAndCompany(userId, company.id)
      : Promise.resolve([]),
    getCachedHomepageUxReportNavigation(company.id, sort),
    getUxCompanyDetailReportsByCompanyId(company.id),
  ])

  const report = mapUxReportDetailForClient(
    company,
    paidReportTypes,
    mapUxReportDetailFilesForClient(detailReports)
  )
  const clientNavigation = mapUxReportNavigationForClient(navigation)
  const summaryHtmlContent =
    report.uxSummaryFileUrl &&
    isHtmlReportFile(report.uxSummaryFileUrl, report.uxSummaryFileName)
      ? await getBlobHtmlContent(report.uxSummaryFileUrl)
      : null

  return (
    <BreadcrumbWrapper
      pageName="ux-report-detail"
      breadcrumbItem={defaultBreadcrumbItems.uxReportDetail(report.id, report.name, sort)}
      enableTabTracking={false}
      className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] text-white"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8">
        <UxReportViewTracker companyId={report.id} />
        <UxReportDetailScrollTop />
        <HomepageVisitRefreshMarker />
        <UxReportDetailNavigation navigation={clientNavigation} sort={sort} />

        <div className="mb-8">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              {report.name}
            </h1>
            {report.hasPaidDetail ? (
              <Badge className="border-transparent bg-blue-500/15 text-blue-300">
                상세 보고서 결제
              </Badge>
            ) : null}
            {report.hasPaidImprovement ? (
              <Badge className="border-transparent bg-emerald-500/15 text-emerald-300">
                개선 보고서 결제
              </Badge>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {hasUxClass(report.uxClass) ? (
              <div className="bg-yellow-500/20 px-2 py-1 rounded-lg">
                <span className="text-sm font-medium text-yellow-400">
                  {formatUxClassLabel(report.uxClass)}
                </span>
              </div>
            ) : null}
            <div className="flex items-center text-gray-400 text-sm">
              <Calendar className="w-4 h-4 mr-1" />
              {formatDisplayDate(report.displayDate)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50">
            <CardContent className="p-5">
              <p className="text-sm text-gray-400 mb-1">등록날짜</p>
              <p className="text-lg font-semibold text-white">
                {formatDisplayDate(report.displayDate)}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50">
            <CardContent className="p-5">
              <p className="text-sm text-gray-400 mb-1">UX Class</p>
              <p className="text-lg font-semibold text-white">{formatUxClassLabel(report.uxClass)}</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50">
            <CardContent className="p-5">
              <div className="flex items-center text-sm text-gray-400 mb-1">
                <Eye className="w-4 h-4 mr-1" />
                조회 수
              </div>
              <p className="text-lg font-semibold text-white">
                {report.viewCount.toLocaleString("ko-KR")}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50">
            <CardContent className="p-5">
              <div className="flex items-center text-sm text-gray-400 mb-1">
                <Download className="w-4 h-4 mr-1" />
                다운로드 수
              </div>
              <p className="text-lg font-semibold text-white">
                {report.downloadCount.toLocaleString("ko-KR")}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="mb-8">
          <UxReportDetailDownloads
            companyId={report.id}
            companyName={report.name}
            downloadPrice={report.downloadPrice}
            improvementDownloadPrice={report.improvementDownloadPrice}
            hasPaidDetail={report.hasPaidDetail}
            hasPaidImprovement={report.hasPaidImprovement}
            hasDetailFile={report.hasDetailFile}
            hasImprovementFile={report.hasImprovementFile}
            detailFileName={report.uxDetailFileName}
            improvementFileName={report.uxImprovementFileName}
            detailReports={report.detailReports}
          />
        </div>

        <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-2xl">
          <CardHeader>
            <CardTitle className="text-xl text-white">UX 평가 요약 보고서</CardTitle>
          </CardHeader>
          <CardContent>
            {report.hasSummaryFile && report.uxSummaryFileUrl ? (
              <PdfFullViewer
                fileUrl={report.uxSummaryFileUrl}
                fileName={report.uxSummaryFileName}
                htmlContent={summaryHtmlContent}
              />
            ) : (
              <p className="text-gray-400">등록된 UX 평가 요약 보고서가 없습니다.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </BreadcrumbWrapper>
  )
}
