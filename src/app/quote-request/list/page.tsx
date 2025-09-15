import { Suspense } from 'react'
import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { getQuoteRequestsByUserId } from '@/db/queries/quote-requests'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import BreadcrumbWrapper from '@/components/BreadcrumbWrapper'
import { defaultBreadcrumbItems } from '@/lib/breadcrumb-items'
import { Plus, Calendar, MapPin, Clock, FileText, Edit } from 'lucide-react'
import Link from 'next/link'
import DeleteQuoteRequestDialog from '@/components/DeleteQuoteRequestDialog'
import QuoteRequestListNotification from '@/components/QuoteRequestListNotification'

// 견적 요청 타입 정의
type QuoteRequest = {
  id: number
  clerkUserId: string | null
  requesterName: string
  requesterPhone: string
  requesterEmail: string | null
  projectName: string
  siteLocation: string
  constructionPeriod: string
  constructionScope: string
  constructionVolume: string
  insulationMaterial: string | null
  specialRequirements: string | null
  status: string | null
  viewCount: number | null
  createdAt: Date
  updatedAt: Date
}

export const metadata = {
  title: '견적 요청 목록 - 단열/결로 시공 전문',
  description: '내가 요청한 견적 목록을 확인하고 관리하세요.',
}

async function getQuoteRequests(userId: string) {
  try {
    const requests = await getQuoteRequestsByUserId(userId)
    return requests
  } catch (error) {
    console.error('견적 요청 목록 조회 실패:', error)
    return []
  }
}

function QuoteRequestCard({ request }: { request: QuoteRequest }) {
  const createdDate = new Date(request.createdAt).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case 'active':
        return 'bg-green-500/20 text-green-400 border-green-500/30'
      case 'closed':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
      case 'cancelled':
        return 'bg-red-500/20 text-red-400 border-red-500/30'
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30'
    }
  }

  const getStatusText = (status: string | null) => {
    switch (status) {
      case 'active':
        return '접수중'
      case 'closed':
        return '완료'
      case 'cancelled':
        return '취소'
      default:
        return '알 수 없음'
    }
  }

  return (
    <Card className="bg-gray-900/50 border-gray-700/50 backdrop-blur-sm hover:bg-gray-800/50 transition-colors">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg font-semibold text-white">
              {request.projectName}
            </CardTitle>
            <div className="flex items-center text-sm text-gray-400">
              <Calendar className="w-4 h-4 mr-1" />
              {createdDate}
            </div>
          </div>
          <Badge className={getStatusColor(request.status)}>
            {getStatusText(request.status)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="flex items-center text-gray-300">
            <MapPin className="w-4 h-4 mr-2 text-gray-400" />
            <span className="font-medium mr-2">현장:</span>
            <span className="text-gray-400">{request.siteLocation}</span>
          </div>
          <div className="flex items-center text-gray-300">
            <Clock className="w-4 h-4 mr-2 text-gray-400" />
            <span className="font-medium mr-2">기간:</span>
            <span className="text-gray-400">{request.constructionPeriod}</span>
          </div>
        </div>

        <div className="text-sm text-gray-400">
          <p className="line-clamp-2">{request.constructionScope}</p>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-gray-700">
          <Link href={`/quote-request/edit/${request.id}`}>
            <Button variant="outline" size="sm" className="border-gray-600 text-gray-300 hover:bg-gray-800">
              <Edit className="w-4 h-4 mr-1" />
              수정
            </Button>
          </Link>
          <DeleteQuoteRequestDialog 
            requestId={request.id.toString()}
            projectName={request.projectName}
          />
        </div>
      </CardContent>
    </Card>
  )
}

function EmptyState() {
  return (
    <Card className="bg-gray-900/50 border-gray-700/50 backdrop-blur-sm">
      <CardContent className="py-12 text-center">
        <FileText className="w-16 h-16 text-gray-500 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-white mb-2">
          아직 요청한 견적이 없습니다
        </h3>
        <p className="text-gray-400 mb-6">
          전문 업체의 견적을 받아보세요
        </p>
        <Link href="/quote-request/create">
          <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
            <Plus className="w-4 h-4 mr-2" />
            첫 견적 요청하기
          </Button>
        </Link>
      </CardContent>
    </Card>
  )
}

export default async function QuoteRequestListPage() {
  const user = await currentUser()
  
  if (!user?.id) {
    redirect('/sign-in')
  }

  const requests = await getQuoteRequests(user.id)

  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] flex items-center justify-center">
        <div className="text-white text-lg">페이지를 불러오는 중...</div>
      </div>
    }>
      <BreadcrumbWrapper
        pageName="quote-request-list"
        breadcrumbItem={defaultBreadcrumbItems.quoteRequestList()}
      >
        <QuoteRequestListNotification />
        <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] py-8 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-white mb-2">
                  견적 요청 목록
                </h1>
                <p className="text-gray-400">
                  요청하신 견적 목록을 확인하고 관리하세요
                </p>
              </div>
              <Link href="/quote-request/create">
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                  <Plus className="w-4 h-4 mr-2" />
                  견적 요청하기
                </Button>
              </Link>
            </div>

            {requests.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="space-y-4">
                <div className="text-right text-sm text-gray-400 mb-4">
                  총 {requests.length}개의 요청
                </div>
                {requests.map((request) => (
                  <QuoteRequestCard key={request.id} request={request} />
                ))}
              </div>
            )}
          </div>
        </div>
      </BreadcrumbWrapper>
    </Suspense>
  )
}
