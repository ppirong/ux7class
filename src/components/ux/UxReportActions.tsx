"use client"

import { useState } from "react"
import { Download } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  downloadUxDetailAction,
  downloadUxImprovementAction,
  downloadUxSummaryAction,
} from "@/app/actions/ux-download-actions"

interface DetailReportDownloadItem {
  id: number
  reportName: string
  fileName: string | null
}

interface UxReportActionsProps {
  companyId: number
  companyName: string
  downloadPrice: number
  improvementDownloadPrice: number
  hasPaid: boolean
  summaryFileName: string | null
  detailFileName: string | null
  improvementFileName: string | null
  hasSummaryFile: boolean
  hasDetailFile: boolean
  hasImprovementFile: boolean
  detailReports: DetailReportDownloadItem[]
}

function triggerBrowserDownload(url: string, fileName: string): void {
  const link = document.createElement("a")
  link.href = url
  link.download = fileName
  link.target = "_blank"
  link.rel = "noopener noreferrer"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export default function UxReportActions({
  companyId,
  summaryFileName,
  detailFileName,
  improvementFileName,
  hasSummaryFile,
  hasDetailFile,
  hasImprovementFile,
  detailReports,
}: UxReportActionsProps) {
  const [isSummaryLoading, setIsSummaryLoading] = useState(false)
  const [isDetailLoading, setIsDetailLoading] = useState(false)
  const [loadingDetailReportId, setLoadingDetailReportId] = useState<number | null>(null)
  const [isImprovementLoading, setIsImprovementLoading] = useState(false)
  const hasMultipleDetailReports = detailReports.length >= 2

  const handleSummaryDownload = async (): Promise<void> => {
    setIsSummaryLoading(true)
    const result = await downloadUxSummaryAction(companyId)
    setIsSummaryLoading(false)

    if (!result.success || !result.url) {
      toast.error(result.message)
      return
    }

    triggerBrowserDownload(result.url, result.fileName ?? summaryFileName ?? "ux-summary")
    toast.success("보고서가 다운로드되었습니다.")
  }

  const handleDetailDownload = async (reportId?: number): Promise<void> => {
    if (reportId) {
      setLoadingDetailReportId(reportId)
    } else {
      setIsDetailLoading(true)
    }
    const result = await downloadUxDetailAction(companyId, reportId)
    setIsDetailLoading(false)
    setLoadingDetailReportId(null)

    if (!result.success || !result.url) {
      toast.error(result.message)
      return
    }

    triggerBrowserDownload(result.url, result.fileName ?? detailFileName ?? "ux-detail-report")
    toast.success("보고서가 다운로드되었습니다.")
  }

  const handleImprovementDownload = async (): Promise<void> => {
    setIsImprovementLoading(true)
    const result = await downloadUxImprovementAction(companyId)
    setIsImprovementLoading(false)

    if (!result.success || !result.url) {
      toast.error(result.message)
      return
    }

    triggerBrowserDownload(
      result.url,
      result.fileName ?? improvementFileName ?? "ux-improvement-report"
    )
    toast.success("보고서가 다운로드되었습니다.")
  }

  return (
    <div className="flex flex-col gap-2">
      {hasSummaryFile ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => void handleSummaryDownload()}
          disabled={isSummaryLoading}
        >
          <Download className="w-4 h-4" />
          요약 보고서
        </Button>
      ) : null}

      {hasMultipleDetailReports
        ? detailReports.map((report) => (
            <Button
              key={report.id}
              type="button"
              size="sm"
              onClick={() => void handleDetailDownload(report.id)}
              disabled={loadingDetailReportId === report.id}
            >
              <Download className="w-4 h-4" />
              {report.reportName}
            </Button>
          ))
        : hasDetailFile ? (
            <Button
              type="button"
              size="sm"
              onClick={() => void handleDetailDownload()}
              disabled={isDetailLoading}
            >
              <Download className="w-4 h-4" />
              상세 보고서
            </Button>
          ) : null}

      {hasImprovementFile ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => void handleImprovementDownload()}
          disabled={isImprovementLoading}
        >
          <Download className="w-4 h-4" />
          개선 제안 보고서
        </Button>
      ) : null}
    </div>
  )
}
