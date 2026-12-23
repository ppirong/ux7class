"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { Download } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  downloadUxDetailAction,
  downloadUxImprovementAction,
  openUxPaymentDialogAction,
} from "@/app/actions/ux-download-actions"

interface DetailReportDownloadItem {
  id: number
  reportName: string
  fileName: string | null
}

interface UxReportDetailDownloadsProps {
  companyId: number
  companyName: string
  downloadPrice: number
  improvementDownloadPrice: number
  hasPaid: boolean
  hasDetailFile: boolean
  hasImprovementFile: boolean
  detailFileName: string | null
  improvementFileName: string | null
  detailReports?: DetailReportDownloadItem[]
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

export default function UxReportDetailDownloads({
  companyId,
  companyName,
  downloadPrice,
  improvementDownloadPrice,
  hasPaid,
  hasDetailFile,
  hasImprovementFile,
  detailFileName,
  improvementFileName,
  detailReports = [],
}: UxReportDetailDownloadsProps): React.ReactNode {
  const router = useRouter()
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [paymentTarget, setPaymentTarget] = useState<"detail" | "improvement">("detail")
  const [isDetailLoading, setIsDetailLoading] = useState(false)
  const [loadingDetailReportId, setLoadingDetailReportId] = useState<number | null>(null)
  const [isImprovementLoading, setIsImprovementLoading] = useState(false)
  const hasMultipleDetailReports = detailReports.length >= 2
  const canDownloadDetail = hasPaid || downloadPrice === 0
  const canDownloadImprovement = hasPaid || improvementDownloadPrice === 0

  const paymentPrice =
    paymentTarget === "improvement" ? improvementDownloadPrice : downloadPrice
  const paymentTitle =
    paymentTarget === "improvement"
      ? "개선 제안 보고서 결제"
      : "상세 보고서 결제"

  const handlePaidDownload = async (
    target: "detail" | "improvement",
    reportId?: number
  ): Promise<void> => {
    const canDownload = target === "improvement" ? canDownloadImprovement : canDownloadDetail
    if (!canDownload) {
      const result = await openUxPaymentDialogAction(companyId)
      if (!result.success) {
        toast.error(result.message)
        return
      }
      setPaymentTarget(target)
      setPaymentOpen(true)
      return
    }

    if (target === "detail") {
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
      router.refresh()
      return
    }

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
    router.refresh()
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-gray-700/50 bg-gray-900/50 p-4 space-y-3">
          <div>
            <p className="text-sm text-gray-400">UX 상세 보고서 다운로드 가격</p>
            <p className="text-xl font-semibold text-white">
              {downloadPrice.toLocaleString("ko-KR")}원
            </p>
          </div>
          {hasMultipleDetailReports ? (
            <div className="space-y-2">
              {detailReports.map((report) => (
                <Button
                  key={report.id}
                  type="button"
                  className="w-full"
                  disabled={!hasDetailFile || loadingDetailReportId === report.id}
                  onClick={() => {
                    void handlePaidDownload("detail", report.id)
                  }}
                >
                  <Download className="w-4 h-4" />
                  {report.reportName} 다운로드
                </Button>
              ))}
            </div>
          ) : (
            <Button
              type="button"
              className="w-full"
              disabled={!hasDetailFile || isDetailLoading}
              onClick={() => {
                void handlePaidDownload("detail")
              }}
            >
              <Download className="w-4 h-4" />
              UX 상세 보고서 다운로드
            </Button>
          )}
        </div>

        <div className="rounded-xl border border-gray-700/50 bg-gray-900/50 p-4 space-y-3">
          <div>
            <p className="text-sm text-gray-400">UX 개선 제안 보고서 다운로드 가격</p>
            <p className="text-xl font-semibold text-white">
              {improvementDownloadPrice.toLocaleString("ko-KR")}원
            </p>
          </div>
          <Button
            type="button"
            className="w-full"
            disabled={!hasImprovementFile || isImprovementLoading}
            onClick={() => {
              void handlePaidDownload("improvement")
            }}
          >
            <Download className="w-4 h-4" />
            UX 개선 제안 보고서 다운로드
          </Button>
        </div>
      </div>

      <Dialog open={paymentOpen} onOpenChange={setPaymentOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{paymentTitle}</DialogTitle>
            <DialogDescription>
              {companyName}의 유료 보고서를 다운로드하려면 결제가 필요합니다.
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-lg border px-4 py-3 text-sm">
            다운로드 가격: {paymentPrice.toLocaleString("ko-KR")}원
          </div>
          <p className="text-sm text-muted-foreground">
            결제 다이얼로그와 결제 모듈은 이후 연결됩니다. 결제가 완료되면 유료 보고서를 다운로드할 수 있습니다.
          </p>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setPaymentOpen(false)}>
              닫기
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
