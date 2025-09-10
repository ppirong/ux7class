import { Suspense } from 'react'
import { currentUser } from '@clerk/nextjs/server'
import QuoteRequestForm from '@/components/QuoteRequestForm'
import BreadcrumbWrapper from '@/components/BreadcrumbWrapper'
import { defaultBreadcrumbItems } from '@/lib/breadcrumb-items'

export const metadata = {
  title: '무료 견적 요청 - 단열/결로 시공 전문',
  description: '단열 및 결로 방지 시공에 대한 전문적인 견적을 무료로 받아보세요.',
}

export default async function QuoteRequestCreatePage() {
  const user = await currentUser()
  
  // 로그인한 사용자의 이메일 정보 가져오기
  const userEmail = user?.primaryEmailAddress?.emailAddress || ''
  
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] flex items-center justify-center">
        <div className="text-white text-lg">페이지를 불러오는 중...</div>
      </div>
    }>
      <BreadcrumbWrapper
        pageName="quote-request-create"
        breadcrumbItem={defaultBreadcrumbItems.quoteRequestCreate()}
      >
        <QuoteRequestForm userEmail={userEmail} />
      </BreadcrumbWrapper>
    </Suspense>
  )
}
