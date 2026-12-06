import type { ReactNode } from 'react'
import { Card } from './Card'

type TrendTone = 'positive' | 'negative' | 'neutral'

interface StatCardProps {
  label: string
  value: string
  detail: string
  trend?: string
  trendTone?: TrendTone
  icon?: ReactNode
}

const trendColors: Record<TrendTone, string> = {
  positive: 'bg-success-50 text-success-700 border-success-100',
  negative: 'bg-danger-50 text-danger-700 border-danger-100',
  neutral: 'bg-primary-soft text-primary border-brand-100',
}

export function StatCard({
  label,
  value,
  detail,
  trend,
  trendTone = 'neutral',
  icon,
}: StatCardProps) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium text-muted">{label}</p>
        {icon ? (
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-control bg-primary-soft text-primary"
          >
            {icon}
          </span>
        ) : null}
      </div>
      <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
        <p className="text-2xl font-semibold tracking-tight text-ink tabular-nums">
          {value}
        </p>
        {trend ? (
          <span
            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium leading-4 ${trendColors[trendTone]}`}
          >
            {trend}
          </span>
        ) : null}
      </div>
      <p className="mt-2 text-xs leading-5 text-muted">{detail}</p>
    </Card>
  )
}
