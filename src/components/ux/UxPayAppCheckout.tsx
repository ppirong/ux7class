"use client"

import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  abortUxPaymentAction,
  getUxPaymentStatusAction,
  startUxPaymentAction,
} from "@/app/actions/ux-payment-actions"

interface UxPayAppCheckoutProps {
  companyId: number
  reportType: "detail" | "improvement"
  reportName: string
  amount: number
  onPaid: () => void
  onClose: () => void
  onPayingChange?: (isPaying: boolean) => void
}

export interface UxPayAppCheckoutHandle {
  requestCancel: () => void
}

const POLL_INTERVAL_MS = 1500
const PAYMENT_TIMEOUT_MS = 15 * 60 * 1000
const POPUP_CLOSE_GRACE_MS = 60 * 1000
const PROGRESS_TOAST_ID = "ux-payapp-progress"
const CANCEL_CONFIRM_TOAST_ID = "ux-payapp-cancel-confirm"

function sendAbortBeacon(paymentId: number, failReason: string): void {
  const payload = JSON.stringify({ paymentId, failReason })
  const blob = new Blob([payload], { type: "application/json" })
  navigator.sendBeacon("/api/payapp/abort", blob)
}

const UxPayAppCheckout = forwardRef<UxPayAppCheckoutHandle, UxPayAppCheckoutProps>(
  function UxPayAppCheckout(
    {
      companyId,
      reportType,
      reportName,
      amount,
      onPaid,
      onClose,
      onPayingChange,
    },
    ref
  ): React.ReactNode {
    const router = useRouter()
    const [isStarting, setIsStarting] = useState(false)
    const [isWaiting, setIsWaiting] = useState(false)
    const paymentIdRef = useRef<number | null>(null)
    const popupRef = useRef<Window | null>(null)
    const settledRef = useRef(false)
    const popupClosedAtRef = useRef<number | null>(null)
    const pollTimerRef = useRef<number | null>(null)
    const closeWatchRef = useRef<number | null>(null)
    const timeoutRef = useRef<number | null>(null)
    const confirmingCancelRef = useRef(false)

    const isPaying = isStarting || isWaiting

    const clearWatchers = (): void => {
      if (pollTimerRef.current !== null) {
        window.clearInterval(pollTimerRef.current)
        pollTimerRef.current = null
      }
      if (closeWatchRef.current !== null) {
        window.clearInterval(closeWatchRef.current)
        closeWatchRef.current = null
      }
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
    }

    const setPayingState = (nextWaiting: boolean, nextStarting = false): void => {
      setIsWaiting(nextWaiting)
      setIsStarting(nextStarting)
      onPayingChange?.(nextWaiting || nextStarting)
    }

    const settleSuccess = (): void => {
      if (settledRef.current) {
        return
      }
      settledRef.current = true
      confirmingCancelRef.current = false
      toast.dismiss(CANCEL_CONFIRM_TOAST_ID)
      clearWatchers()
      popupRef.current?.close()
      toast.success("결제가 완료되었습니다.", { id: PROGRESS_TOAST_ID })
      setPayingState(false)
      onPaid()
      router.push("/dashboard?tab=payments")
      router.refresh()
    }

    const settleFailure = async (
      failReason: string,
      cancelledByUser = false
    ): Promise<void> => {
      if (settledRef.current) {
        return
      }
      settledRef.current = true
      confirmingCancelRef.current = false
      toast.dismiss(CANCEL_CONFIRM_TOAST_ID)
      clearWatchers()
      popupRef.current?.close()

      const paymentId = paymentIdRef.current
      if (paymentId) {
        const result = await abortUxPaymentAction({ paymentId, failReason })
        if (result.status === "paid") {
          toast.success("결제가 완료되었습니다.", { id: PROGRESS_TOAST_ID })
          setPayingState(false)
          onPaid()
          router.push("/dashboard?tab=payments")
          router.refresh()
          return
        }
        if (result.status === "requested") {
          settledRef.current = false
          setPayingState(true)
          toast.loading("결제가 진행 중입니다. 결제창에서 결제를 완료해 주세요.", {
            id: PROGRESS_TOAST_ID,
          })
          watchPayment(paymentId)
          return
        }
      }

      if (cancelledByUser) {
        toast.success("결제가 취소되었습니다.", { id: PROGRESS_TOAST_ID })
      } else {
        toast.error(failReason, { id: PROGRESS_TOAST_ID })
      }
      setPayingState(false)
    }

    const confirmCancelPayment = (): void => {
      void settleFailure("사용자가 결제를 취소했습니다.", true).then(() => {
        onClose()
      })
    }

    const restoreProgressToast = (): void => {
      if (settledRef.current || !paymentIdRef.current) {
        return
      }
      toast.loading("결제가 진행 중입니다. 결제창에서 결제를 완료해 주세요.", {
        id: PROGRESS_TOAST_ID,
      })
    }

    const requestCancel = (): void => {
      if (!isPaying && !paymentIdRef.current) {
        onClose()
        return
      }

      if (settledRef.current) {
        onClose()
        return
      }

      if (confirmingCancelRef.current) {
        return
      }

      confirmingCancelRef.current = true
      toast.dismiss(PROGRESS_TOAST_ID)
      toast("결제를 취소하시겠습니까?", {
        id: CANCEL_CONFIRM_TOAST_ID,
        duration: 10000,
        action: {
          label: "결제 취소",
          onClick: () => {
            confirmCancelPayment()
          },
        },
        cancel: {
          label: "계속 결제",
          onClick: () => {
            confirmingCancelRef.current = false
            restoreProgressToast()
          },
        },
        onDismiss: () => {
          confirmingCancelRef.current = false
          restoreProgressToast()
        },
        onAutoClose: () => {
          confirmingCancelRef.current = false
          restoreProgressToast()
        },
      })
    }

    useImperativeHandle(ref, () => ({
      requestCancel,
    }))

    useEffect(() => {
      const handlePageHide = (): void => {
        const paymentId = paymentIdRef.current
        if (!paymentId || settledRef.current) {
          return
        }
        sendAbortBeacon(
          paymentId,
          "페이지를 벗어나 결제가 중단되어 페이앱 결제 요청을 정리했습니다."
        )
      }

      window.addEventListener("pagehide", handlePageHide)
      return () => {
        window.removeEventListener("pagehide", handlePageHide)
        const paymentId = paymentIdRef.current
        if (paymentId && !settledRef.current) {
          void abortUxPaymentAction({
            paymentId,
            failReason: "결제 화면이 닫혀 페이앱 결제 요청을 정리했습니다.",
          })
        }
        if (!settledRef.current) {
          toast.dismiss(PROGRESS_TOAST_ID)
          toast.dismiss(CANCEL_CONFIRM_TOAST_ID)
        }
        clearWatchers()
      }
    }, [])

    const watchPayment = (paymentId: number): void => {
      pollTimerRef.current = window.setInterval(() => {
        void getUxPaymentStatusAction(paymentId).then((result) => {
          if (!result.success || settledRef.current) {
            return
          }
          if (result.status === "paid") {
            settleSuccess()
          }
          if (result.status === "aborted") {
            void settleFailure(result.failReason || "결제가 중단되었습니다.")
          }
        })
      }, POLL_INTERVAL_MS)

      closeWatchRef.current = window.setInterval(() => {
        const popup = popupRef.current
        if (popup && !popup.closed) {
          popupClosedAtRef.current = null
          return
        }

        if (popupClosedAtRef.current === null) {
          popupClosedAtRef.current = Date.now()
        }

        void getUxPaymentStatusAction(paymentId).then((result) => {
          if (settledRef.current) {
            return
          }
          if (result.status === "paid") {
            settleSuccess()
            return
          }

          const closedAt = popupClosedAtRef.current
          if (closedAt !== null && Date.now() - closedAt >= POPUP_CLOSE_GRACE_MS) {
            void settleFailure(
              "결제창이 닫혀 결제가 중단되었습니다. 페이앱 결제 요청을 정리했습니다."
            )
          }
        })
      }, 700)

      timeoutRef.current = window.setTimeout(() => {
        void settleFailure(
          "결제 제한 시간이 지나 결제가 중단되었습니다. 페이앱 결제 요청을 정리했습니다."
        )
      }, PAYMENT_TIMEOUT_MS)
    }

    const handleStartPayment = async (): Promise<void> => {
      setPayingState(false, true)
      settledRef.current = false
      popupClosedAtRef.current = null
      toast.loading("결제 요청을 준비하고 있습니다.", { id: PROGRESS_TOAST_ID })

      const popup = window.open("about:blank", "PayAppWindow")
      popupRef.current = popup

      const result = await startUxPaymentAction({
        companyId,
        reportType,
      })

      if (result.alreadyPaid) {
        popup?.close()
        toast.success("이미 결제가 완료된 보고서입니다.", { id: PROGRESS_TOAST_ID })
        setPayingState(false)
        onPaid()
        router.push("/dashboard?tab=payments")
        router.refresh()
        return
      }

      if (!result.success || !result.paymentId || !result.payUrl) {
        popup?.close()
        toast.error(result.message, { id: PROGRESS_TOAST_ID })
        setPayingState(false)
        return
      }

      paymentIdRef.current = result.paymentId
      setPayingState(true)
      toast.loading("결제가 진행 중입니다. 결제창에서 결제를 완료해 주세요.", {
        id: PROGRESS_TOAST_ID,
      })

      if (popup) {
        popup.location.href = result.payUrl
      } else {
        const fallbackPopup = window.open(result.payUrl, "PayAppWindow")
        popupRef.current = fallbackPopup
        if (!fallbackPopup) {
          await settleFailure(
            "결제창을 열 수 없어 결제가 중단되었습니다. 팝업 차단을 해제한 뒤 다시 시도해 주세요."
          )
          return
        }
      }

      watchPayment(result.paymentId)
    }

    return (
      <div className="space-y-4">
        <div className="space-y-2 rounded-lg border px-4 py-3 text-sm">
          <p>
            <span className="text-muted-foreground">보고서 이름: </span>
            {reportName}
          </p>
          <p>
            <span className="text-muted-foreground">다운로드 가격: </span>
            {amount.toLocaleString("ko-KR")}원
          </p>
        </div>
        <p className="text-sm text-muted-foreground">
          결제 완료 후 다운로드한 보고서는 결제 취소할 수 없습니다.
        </p>
        {isWaiting ? (
          <p className="text-sm text-muted-foreground">
            결제 진행 상황은 토스트 팝업으로 안내됩니다.
          </p>
        ) : null}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={requestCancel}>
            취소
          </Button>
          <Button
            type="button"
            onClick={() => void handleStartPayment()}
            disabled={isPaying}
          >
            {isStarting ? "결제 요청 중..." : isWaiting ? "결제 진행 중..." : "결제하기"}
          </Button>
        </div>
      </div>
    )
  }
)

export default UxPayAppCheckout
