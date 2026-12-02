import { Card } from './Card'

interface StatCardProps {
  label: string
  value: string
  detail: string
  trend?: string
}

export function StatCard({ label, value, detail, trend }: StatCardProps) {
  return (
    <Card className="p-6">
      <p className="text-xs uppercase tracking-wider text-muted">{label}</p>
      <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <p className="text-2xl font-bold tracking-tight text-ink">{value}</p>
        {trend && (
          <span className="mt-1 text-xs font-medium text-accent-700">
            {trend}
          </span>
        )}
      </div>
      <p className="mt-3 text-sm leading-6 text-muted">{detail}</p>
    </Card>
  )
}
