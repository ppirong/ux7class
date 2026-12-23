import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { ClientPaymentEventManagementData } from "@/lib/admin-dto-mappers"

function getEventBadgeClass(eventType: string): string {
  if (eventType === "succeeded") {
    return "bg-green-500/20 text-green-400 border-green-500/30"
  }
  if (eventType === "aborted") {
    return "bg-red-500/20 text-red-400 border-red-500/30"
  }
  return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
}

export default function AdminPaymentEventList({
  events,
}: {
  events: ClientPaymentEventManagementData[]
}) {
  return (
    <Card className="bg-card/70">
      <CardContent className="px-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="px-6 py-3 font-medium">구분</th>
                <th className="px-6 py-3 font-medium">날짜</th>
                <th className="px-6 py-3 font-medium">시간</th>
                <th className="px-6 py-3 font-medium">사용자 이름</th>
                <th className="px-6 py-3 font-medium">결제 금액</th>
                <th className="px-6 py-3 font-medium">결제 실패 사유</th>
              </tr>
            </thead>
            <tbody>
              {events.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                    결제 현황이 없습니다.
                  </td>
                </tr>
              ) : (
                events.map((event) => (
                  <tr key={event.id} className="border-b last:border-0">
                    <td className="px-6 py-4">
                      <Badge className={getEventBadgeClass(event.eventType)}>
                        {event.eventLabel}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">{event.date}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{event.time}</td>
                    <td className="px-6 py-4 font-medium">{event.userName}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {event.amount.toLocaleString("ko-KR")}원
                    </td>
                    <td className="px-6 py-4">{event.failReason}</td>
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
