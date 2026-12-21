"use client"

import React, { useState } from "react"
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
}: UxReportDetailDownloadsProps): React.ReactNode {
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [paymentTarget, setPaymentTarget] = useState<"detail" | "improvement">("detail")
  const [isDetailLoading, setIsDetailLoading] = useState(false)
  const [isImprovementLoading, setIsImprovementLoading] = useState(false)

  const paymentPrice =
    paymentTarget === "improvement" ? improvementDownloadPrice : downloadPrice
  const paymentTitle =
    paymentTarget === "improvement"
      ? "개선 제안 보고서 결제"
      : "상세 보고서 결제"

  const handlePaidDownload = async (
    target: "detail" | "improvement"
  ): Promise<void> => {
    if (!hasPaid) {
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
      setIsDetailLoading(true)
      const result = await downloadUxDetailAction(companyId)
      setIsDetailLoading(false)
      if (!result.success || !result.url) {
        toast.error(result.message)
        return
      }
      triggerBrowserDownload(result.url, result.fileName ?? detailFileName ?? "ux-detail-report")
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
