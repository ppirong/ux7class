"use client"

import React, { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Download } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  downloadUxDetailAction,
  downloadUxImprovementAction,
  openUxPaymentDialogAction,
} from "@/app/actions/ux-download-actions"
import UxPayAppCheckout, {
  type UxPayAppCheckoutHandle,
} from "@/components/ux/UxPayAppCheckout"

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
  hasPaidDetail: boolean
  hasPaidImprovement: boolean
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
  hasPaidDetail,
  hasPaidImprovement,
  hasDetailFile,
  hasImprovementFile,
  detailFileName,
  improvementFileName,
  detailReports = [],
}: UxReportDetailDownloadsProps): React.ReactNode {
  const router = useRouter()
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [paymentTarget, setPaymentTarget] = useState<"detail" | "improvement">("detail")
  const [paymentReportName, setPaymentReportName] = useState("UX 상세 보고서")
  const [isPaymentInProgress, setIsPaymentInProgress] = useState(false)
  const checkoutRef = useRef<UxPayAppCheckoutHandle | null>(null)
  const [isDetailLoading, setIsDetailLoading] = useState(false)
  const [loadingDetailReportId, setLoadingDetailReportId] = useState<number | null>(null)
  const [isImprovementLoading, setIsImprovementLoading] = useState(false)
  const [paidDetailLocally, setPaidDetailLocally] = useState(hasPaidDetail)
  const [paidImprovementLocally, setPaidImprovementLocally] =
    useState(hasPaidImprovement)
  const pendingDownloadRef = useRef<{
    target: "detail" | "improvement"
    reportId?: number
  } | null>(null)
  const hasMultipleDetailReports = detailReports.length >= 2
  const canDownloadDetail = paidDetailLocally || downloadPrice === 0
  const canDownloadImprovement =
    paidImprovementLocally || improvementDownloadPrice === 0
  const detailDownloadLabel = canDownloadDetail ? "다운로드" : "결제 후 다운로드"
  const improvementDownloadLabel = canDownloadImprovement
    ? "다운로드"
    : "결제 후 다운로드"

  const paymentPrice =
    paymentTarget === "improvement" ? improvementDownloadPrice : downloadPrice
  const paymentTitle =
    paymentTarget === "improvement"
      ? "개선 제안 보고서 결제"
      : "상세 보고서 결제"

  const openPaymentDialog = (
    target: "detail" | "improvement",
    reportId?: number
  ): void => {
    const detailReport = detailReports.find((report) => report.id === reportId)
    const reportName =
      target === "improvement"
        ? "UX 개선 제안 보고서"
        : detailReport?.reportName ?? "UX 상세 보고서"
    pendingDownloadRef.current = { target, reportId }
    setPaymentTarget(target)
    setPaymentReportName(reportName)
    setPaymentOpen(true)
  }

  const handlePaidDownload = async (
    target: "detail" | "improvement",
    reportId?: number,
    skipPaymentCheck = false
  ): Promise<void> => {
    const canDownload = target === "improvement" ? canDownloadImprovement : canDownloadDetail
    if (!skipPaymentCheck && !canDownload) {
      const result = await openUxPaymentDialogAction(companyId)
      if (!result.success) {
        toast.error(result.message)
        return
      }
      openPaymentDialog(target, reportId)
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
            <p className="flex flex-wrap items-baseline gap-x-2 text-xl font-semibold text-white">
              <span>{downloadPrice.toLocaleString("ko-KR")}원</span>
              {hasMultipleDetailReports ? (
                <span className="text-sm font-normal text-gray-400">
                  (보고서 개당 다운로드 가격)
                </span>
              ) : null}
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
                  {canDownloadDetail
                    ? `${report.reportName} 다운로드`
                    : `${report.reportName} 결제 후 다운로드`}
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
              {detailDownloadLabel}
            </Button>
          )}
        </div>

        <div className="rounded-xl border border-gray-700/50 bg-gray-900/50 p-4 space-y-3">
          {hasImprovementFile ? (
            <>
              <div>
                <p className="text-sm text-gray-400">UX 개선 제안 보고서 다운로드 가격</p>
                <p className="text-xl font-semibold text-white">
                  {improvementDownloadPrice.toLocaleString("ko-KR")}원
                </p>
              </div>
              <Button
                type="button"
                className="w-full"
                disabled={isImprovementLoading}
                onClick={() => {
                  void handlePaidDownload("improvement")
                }}
              >
                <Download className="w-4 h-4" />
                {improvementDownloadLabel}
              </Button>
            </>
          ) : (
            <>
              <div>
                <p className="text-sm text-gray-400">UX 개선 제안 보고서 다운로드 가격</p>
                <p className="text-xl font-semibold text-gray-400">
                  UX 개선 제안 보고서 없음
                </p>
              </div>
              <Button type="button" className="w-full" disabled>
                <Download className="w-4 h-4" />
                결제 후 다운로드
              </Button>
            </>
          )}
        </div>
      </div>

      <Dialog
        open={paymentOpen}
        onOpenChange={(open) => {
          if (!open && isPaymentInProgress) {
            checkoutRef.current?.requestCancel()
            return
          }
          setPaymentOpen(open)
        }}
      >
        <DialogContent
          onPointerDownOutside={(event) => {
            const target = event.target
            if (target instanceof Element && target.closest("[data-sonner-toaster]")) {
              event.preventDefault()
            }
          }}
          onInteractOutside={(event) => {
            const target = event.target
            if (target instanceof Element && target.closest("[data-sonner-toaster]")) {
              event.preventDefault()
            }
          }}
        >
          <DialogHeader>
            <DialogTitle>{paymentTitle}</DialogTitle>
            <DialogDescription>
              {companyName}의 유료 보고서를 다운로드하려면 결제가 필요합니다.
            </DialogDescription>
          </DialogHeader>
          <UxPayAppCheckout
            ref={checkoutRef}
            companyId={companyId}
            reportType={paymentTarget}
            reportName={paymentReportName}
            amount={paymentPrice}
            onPayingChange={setIsPaymentInProgress}
            onPaid={() => {
              if (paymentTarget === "improvement") {
                setPaidImprovementLocally(true)
              } else {
                setPaidDetailLocally(true)
              }
              setPaymentOpen(false)
              pendingDownloadRef.current = null
            }}
            onClose={() => {
              setIsPaymentInProgress(false)
              setPaymentOpen(false)
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  )
}
