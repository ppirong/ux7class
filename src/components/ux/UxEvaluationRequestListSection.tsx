import { LoadingButton } from "@/components/LoadingButton"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Calendar, Globe, Link2, FileText, User } from "lucide-react"
import type { ClientUxEvaluationRequest } from "@/lib/dto-mappers"

function getStatusColor(status: string): string {
  switch (status) {
    case "pending_payment":
      return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
    case "active":
    case "in_progress":
      return "bg-green-500/20 text-green-400 border-green-500/30"
    case "completed":
    case "closed":
      return "bg-blue-500/20 text-blue-400 border-blue-500/30"
    case "cancelled":
      return "bg-red-500/20 text-red-400 border-red-500/30"
    default:
      return "bg-gray-500/20 text-gray-400 border-gray-500/30"
  }
}

function getStatusText(status: string): string {
  switch (status) {
    case "pending_payment":
      return "결제 대기"
    case "active":
    case "in_progress":
      return "진행중"
    case "completed":
    case "closed":
      return "완료"
    case "cancelled":
      return "취소"
    default:
      return "알 수 없음"
  }
}

function UxEvaluationRequestCard({
  request,
}: {
  request: ClientUxEvaluationRequest
}) {
  const createdDate = new Date(request.createdAt).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  })

  return (
    <Card className="bg-gray-900/50 border-gray-700/50 backdrop-blur-sm hover:bg-gray-800/50 transition-colors">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <CardTitle className="text-lg font-semibold text-white truncate">
              {request.siteUrl}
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
          <div className="flex items-center text-gray-300 min-w-0">
            <User className="w-4 h-4 mr-2 text-gray-400 shrink-0" />
            <span className="font-medium mr-2">요청자:</span>
            <span className="text-gray-400 truncate">{request.requesterName}</span>
          </div>
          <div className="flex items-center text-gray-300 min-w-0">
            <Globe className="w-4 h-4 mr-2 text-gray-400 shrink-0" />
            <span className="font-medium mr-2">사이트:</span>
            <span className="text-gray-400 truncate">{request.siteUrl}</span>
          </div>
          <div className="flex items-center text-gray-300 min-w-0 md:col-span-2">
            <Link2 className="w-4 h-4 mr-2 text-gray-400 shrink-0" />
            <span className="font-medium mr-2">회원가입:</span>
            <span className="text-gray-400 truncate">{request.signupUrl}</span>
          </div>
        </div>

        {request.requestNotes ? (
          <div className="text-sm text-gray-400">
            <p className="line-clamp-2">{request.requestNotes}</p>
          </div>
        ) : null}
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
          아직 요청한 UX 평가가 없습니다
        </h3>
        <p className="text-gray-400 mb-6">
          사이트 UX 수준이 7 Class 중에서 어느 단계에 해당하는지 평가를 요청해 보세요
        </p>
        <LoadingButton
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          href="/ux-evaluation-request/create"
        >
          <Plus className="w-4 h-4 mr-2" />
          첫 UX 평가 요청하기
        </LoadingButton>
      </CardContent>
    </Card>
  )
}

export default function UxEvaluationRequestListSection({
  requests,
}: {
  requests: ClientUxEvaluationRequest[]
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">UX 평가 요청 목록</h2>
          <p className="text-gray-400 mt-1">
            요청하신 UX 평가 목록을 확인하고 관리하세요
          </p>
        </div>
        <LoadingButton
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          href="/ux-evaluation-request/create"
        >
          <Plus className="w-4 h-4 mr-2" />
          UX 평가 요청하기
        </LoadingButton>
      </div>

      {requests.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-4">
          <div className="text-right text-sm text-gray-400">
            총 {requests.length}개의 요청
          </div>
          {requests.map((request) => (
            <UxEvaluationRequestCard key={request.id} request={request} />
          ))}
        </div>
      )}
    </div>
  )
}
