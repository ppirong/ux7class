'use client'

import { useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { toast } from 'sonner'

export default function QuoteRequestListNotification() {
  const searchParams = useSearchParams()
  
  useEffect(() => {
    // URL에서 updated 매개변수 확인
    if (searchParams.get('updated') === 'true') {
      toast.success('견적 요청이 성공적으로 수정되었습니다!', {
        description: '수정된 내용으로 관리자와 이메일이 발송되었습니다.',
        duration: 4000,
      })
      
      // URL에서 매개변수 제거 (history API 사용)
      const url = new URL(window.location.href)
      url.searchParams.delete('updated')
      window.history.replaceState({}, '', url.toString())
    }
  }, [searchParams])
  
  return null // 이 컴포넌트는 렌더링하지 않고 side effect만 수행
}
