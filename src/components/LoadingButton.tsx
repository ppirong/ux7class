'use client'

import * as React from "react"
import { Button, buttonVariants } from "@/components/ui/button"
import { useLoading } from "@/context/LoadingContext"
import { cn } from "@/lib/utils"
import { type VariantProps } from "class-variance-authority"
import { useRouter } from "next/navigation"
import { waitForNavigationComplete } from "@/lib/smart-navigation"

interface LoadingButtonProps 
  extends React.ComponentProps<"button">,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  useGlobalLoading?: boolean
  localLoading?: boolean
  loadingText?: string
  href?: string
  navigationTarget?: string
}

const LoadingSpinner = ({ className }: { className?: string }) => (
  <div className={cn("w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin", className)} />
)

export function LoadingButton({
  className,
  variant,
  size,
  asChild = false,
  useGlobalLoading = true,
  localLoading = false,
  loadingText = "로딩 중...",
  children,
  onClick,
  disabled,
  href,
  navigationTarget,
  ...props
}: LoadingButtonProps) {
  const router = useRouter()
  const { isLoading: globalLoading, setLoading } = useLoading()
  const [isLocalLoading, setIsLocalLoading] = React.useState(localLoading)
  
  const isLoading = useGlobalLoading ? globalLoading : isLocalLoading
  const isDisabled = disabled || isLoading

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isDisabled) return

    if (href) {
      // href가 제공된 경우 라우터 네비게이션
      e.preventDefault()
      
      // 클라이언트 사이드에서만 스마트 네비게이션 사용
      if (typeof window === 'undefined') {
        router.push(href)
        return
      }

      if (useGlobalLoading) {
        // 네비게이션 타겟 설정
        setLoading(true, navigationTarget)
        try {
          // 스마트 네비게이션: 실제 페이지 로드 완료를 기다림
          await waitForNavigationComplete(router, href)
        } catch (error) {
          console.warn('Navigation error:', error)
          // 오류 발생 시 기본 네비게이션으로 fallback
          router.push(href)
        } finally {
          setLoading(false)
        }
      } else {
        try {
          setIsLocalLoading(true)
          // 스마트 네비게이션: 실제 페이지 로드 완료를 기다림
          await waitForNavigationComplete(router, href)
        } catch (error) {
          console.warn('Navigation error:', error)
          // 오류 발생 시 기본 네비게이션으로 fallback
          router.push(href)
        } finally {
          setIsLocalLoading(false)
        }
      }
      return
    }

    if (!onClick) return

    if (useGlobalLoading) {
      // 전역 로딩 상태 사용
      setLoading(true, navigationTarget)
      try {
        if (onClick) {
          const result = onClick(e)
          if (result != null && typeof result === 'object' && 'then' in result) {
            await result
          }
        }
      } finally {
        setLoading(false)
      }
    } else {
      // 로컬 로딩 상태 사용
      try {
        setIsLocalLoading(true)
        const result = onClick(e)
        if (result != null && typeof result === 'object' && 'then' in result) {
          await result
        }
      } finally {
        setIsLocalLoading(false)
      }
    }
  }

  return (
    <Button
      className={className}
      variant={variant}
      size={size}
      asChild={asChild}
      onClick={handleClick}
      disabled={isDisabled}
      {...props}
    >
      {isLoading ? (
        <div className="flex items-center gap-2">
          <LoadingSpinner />
          <span>{loadingText}</span>
        </div>
      ) : (
        children
      )}
    </Button>
  )
}
