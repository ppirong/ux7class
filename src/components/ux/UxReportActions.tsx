"use client"

import { useState } from "react"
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
  downloadUxSummaryAction,
  openUxPaymentDialogAction,
} from "@/app/actions/ux-download-actions"

interface UxReportActionsProps {
  companyId: number
  companyName: string
  downloadPrice: number
  hasPaid: boolean
  summaryFileName: string | null
  detailFileName: string | null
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
  companyName,
  downloadPrice,
  hasPaid,
  summaryFileName,
  detailFileName,
}: UxReportActionsProps) {
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [isSummaryLoading, setIsSummaryLoading] = useState(false)
  const [isDetailLoading, setIsDetailLoading] = useState(false)

  const handleSummaryDownload = async (): Promise<void> => {
    setIsSummaryLoading(true)
    const result = await downloadUxSummaryAction(companyId)
    setIsSummaryLoading(false)

    if (!result.success || !result.url) {
      toast.error(result.message)
      return
    }

    triggerBrowserDownload(result.url, result.fileName ?? summaryFileName ?? "ux-summary")
  }

  const handlePaidDownload = async (): Promise<void> => {
    if (hasPaid) {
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

    const result = await openUxPaymentDialogAction(companyId)
    if (!result.success) {
      toast.error(result.message)
      return
    }
    setPaymentOpen(true)
  }

  return (
    <>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => void handleSummaryDownload()}
          disabled={isSummaryLoading}
        >
          <Download className="w-4 h-4" />
          UX 평가 요약(무료)
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={() => void handlePaidDownload()}
          disabled={isDetailLoading}
        >
          <Download className="w-4 h-4" />
          UX 평가 상세 보고서(유료)
        </Button>
      </div>

      <Dialog open={paymentOpen} onOpenChange={setPaymentOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>상세 보고서 결제</DialogTitle>
            <DialogDescription>
              {companyName}의 UX 평가 상세 보고서를 다운로드하려면 결제가 필요합니다.
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-lg border px-4 py-3 text-sm">
            유료 다운로드 가격: {downloadPrice.toLocaleString("ko-KR")}원
          </div>
          <p className="text-sm text-muted-foreground">
            결제 다이얼로그와 결제 모듈은 이후 연결됩니다. 결제가 완료되면 상세 보고서를 다운로드할 수 있습니다.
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
