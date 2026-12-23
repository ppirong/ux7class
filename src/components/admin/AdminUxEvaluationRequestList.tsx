import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { ClientUxEvaluationRequestManagementData } from "@/lib/admin-dto-mappers"
import { formatAdminDate } from "@/lib/admin-page-data"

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

export default function AdminUxEvaluationRequestList({
  requests,
}: {
  requests: ClientUxEvaluationRequestManagementData[]
}) {
  return (
    <Card className="bg-card/70">
      <CardContent className="px-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="px-6 py-3 font-medium">요청 날짜</th>
                <th className="px-6 py-3 font-medium">요청자</th>
                <th className="px-6 py-3 font-medium">연락처</th>
                <th className="px-6 py-3 font-medium">이메일</th>
                <th className="px-6 py-3 font-medium">사이트</th>
                <th className="px-6 py-3 font-medium">로그인 ID</th>
                <th className="px-6 py-3 font-medium">상태</th>
              </tr>
            </thead>
            <tbody>
              {requests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                    등록된 UX 평가 요청이 없습니다.
                  </td>
                </tr>
              ) : (
                requests.map((request) => (
                  <tr key={request.id} className="border-b last:border-0 align-top">
                    <td className="px-6 py-4 whitespace-nowrap">
                      {formatAdminDate(request.createdAt)}
                    </td>
                    <td className="px-6 py-4 font-medium">{request.requesterName}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{request.requesterPhone}</td>
                    <td className="px-6 py-4">{request.requesterEmail}</td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <p className="break-all">{request.siteUrl}</p>
                        {request.requestNotes ? (
                          <p className="text-muted-foreground line-clamp-2">
                            {request.requestNotes}
                          </p>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-6 py-4">{request.loginId}</td>
                    <td className="px-6 py-4">
                      <Badge className={getStatusColor(request.status)}>
                        {getStatusText(request.status)}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
