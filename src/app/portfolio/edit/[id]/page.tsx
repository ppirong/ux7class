import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { notFound } from 'next/navigation'
import { getPortfolioByIdForUser } from '@/db/queries/portfolios'
import PortfolioEditForm from './PortfolioEditForm'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function EditPortfolioPage({ params }: PageProps) {
  const { userId } = await auth()
  
  if (!userId) {
    redirect('/sign-in')
  }

  const { id } = await params
  const portfolioId = parseInt(id)
  
  if (isNaN(portfolioId)) {
    notFound()
  }

  // db/queries 헬퍼 함수로 포트폴리오 데이터 로드
  const portfolio = await getPortfolioByIdForUser(portfolioId, userId)
  
  if (!portfolio) {
    notFound()
  }

  // images 필드를 안전하게 처리
  const portfolioWithImages = {
    ...portfolio,
    images: Array.isArray(portfolio.images) ? portfolio.images : []
  }

  return (
    <PortfolioEditForm 
      portfolio={portfolioWithImages}
      portfolioId={portfolioId}
    />
  )
}