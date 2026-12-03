import { Card } from './Card'

interface StatCardProps {
  label: string
  value: string
  detail: string
  trend?: string
}

export function StatCard({ label, value, detail, trend }: StatCardProps) {
  return (
    <Card className="p-4 sm:p-5">
      <p className="text-xs font-medium text-muted">{label}</p>
      <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <p className="text-2xl font-semibold tracking-tight text-ink tabular-nums">
          {value}
        </p>
        {trend && (
          <span className="text-xs font-medium text-primary">{trend}</span>
        )}
      </div>
      <p className="mt-2 text-xs leading-5 text-muted">{detail}</p>
    </Card>
  )
}
