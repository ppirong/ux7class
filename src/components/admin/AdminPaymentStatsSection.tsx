import { Card, CardContent } from "@/components/ui/card"
import type { ClientPaymentStatsManagementData } from "@/lib/admin-dto-mappers"

function StatCard({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <Card className="bg-card/70">
      <CardContent className="space-y-2">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-semibold text-white">{value}</p>
      </CardContent>
    </Card>
  )
}

export default function AdminPaymentStatsSection({
  title,
  stats,
  amountLabel,
  completedLabel,
  failedLabel,
}: {
  title: string
  stats: ClientPaymentStatsManagementData
  amountLabel: string
  completedLabel: string
  failedLabel: string
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold text-white">{title}</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard
          label={amountLabel}
          value={`${stats.totalAmount.toLocaleString("ko-KR")}원`}
        />
        <StatCard
          label={completedLabel}
          value={`${stats.completedCount.toLocaleString("ko-KR")}건`}
        />
        <StatCard
          label={failedLabel}
          value={`${stats.failedCount.toLocaleString("ko-KR")}건`}
        />
      </div>
    </section>
  )
}
