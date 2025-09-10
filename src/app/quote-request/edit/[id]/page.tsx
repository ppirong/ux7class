import { Suspense } from 'react'
import { currentUser } from '@clerk/nextjs/server'
import { redirect, notFound } from 'next/navigation'
import { getQuoteRequestById } from '@/db/queries/quote-requests'
import QuoteRequestForm from '@/components/QuoteRequestForm'
import BreadcrumbWrapper from '@/components/BreadcrumbWrapper'
import { defaultBreadcrumbItems } from '@/lib/breadcrumb-items'
import type { QuoteRequestFormData } from '@/lib/quote-request-schema'

export const metadata = {
  title: '견적 요청 수정 - 단열/결로 시공 전문',
  description: '견적 요청 내용을 수정하세요.',
}

interface PageProps {
  params: Promise<{ id: string }>
}

async function getQuoteRequest(id: string, userId: string) {
  try {
    const request = await getQuoteRequestById(id, userId)
    return request
  } catch (error) {
    console.error('견적 요청 조회 실패:', error)
    return null
  }
}

export default async function QuoteRequestEditPage({ params }: PageProps) {
  const user = await currentUser()
  
  if (!user?.id) {
    redirect('/sign-in')
  }

  const { id } = await params
  const request = await getQuoteRequest(id, user.id)

  if (!request) {
    notFound()
  }

  // 데이터베이스 스키마를 폼 데이터 형식으로 변환
  const initialData: QuoteRequestFormData = {
    requesterName: request.requesterName,
    requesterPhone: request.requesterPhone,
    requesterEmail: request.requesterEmail || '',
    projectName: request.projectName,
    siteLocation: request.siteLocation,
    constructionPeriod: request.constructionPeriod,
    constructionScope: request.constructionScope,
    constructionVolume: request.constructionVolume,
    insulationMaterial: request.insulationMaterial || '',
    specialRequirements: request.specialRequirements || '',
  }

  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] flex items-center justify-center">
        <div className="text-white text-lg">페이지를 불러오는 중...</div>
      </div>
    }>
      <BreadcrumbWrapper
        pageName="quote-request-edit"
        breadcrumbItem={defaultBreadcrumbItems.quoteRequestEdit(id, request.projectName)}
      >
        <QuoteRequestForm 
          mode="edit"
          initialData={initialData}
          requestId={id}
          userEmail={request.requesterEmail || undefined}
        />
      </BreadcrumbWrapper>
    </Suspense>
  )
}
