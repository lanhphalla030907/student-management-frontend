import type { ReactNode } from 'react'

export const CHART_COLORS = {
  primary: 'var(--color-brand-600)',
  primarySoft: 'var(--color-brand-500)',
  success: 'var(--color-success-600)',
  warning: 'var(--color-warning-600)',
  danger: 'var(--color-danger-600)',
  muted: '#94a3b8',
  grid: 'var(--color-line)',
  text: 'var(--color-muted)',
  ink: 'var(--color-ink)',
} as const

export function ChartCardHeader({
  title,
  subtitle,
  right,
}: {
  title: string
  subtitle?: string
  right?: ReactNode
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h2 className="text-[15px] font-semibold tracking-tight text-ink">{title}</h2>
        {subtitle ? <p className="mt-1 max-w-3xl text-xs leading-5 text-muted">{subtitle}</p> : null}
      </div>
      {right ? <div className="shrink-0">{right}</div> : null}
    </div>
  )
}

export function ChartEmptyState({ message }: { message: string }) {
  return (
    <div className="flex h-[280px] items-center justify-center rounded-xl border border-dashed border-line bg-canvas/30 px-6 text-center">
      <div>
        <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-full bg-canvas text-muted">
          <svg aria-hidden="true" className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.5l4.5-4.5 4 4L16.5 8 21 12.5M4.5 19.5h15" />
          </svg>
        </div>
        <p className="text-sm text-muted">{message}</p>
      </div>
    </div>
  )
}

export interface ChartTooltipItem {
  name?: string
  value?: number | string
  color?: string
  dataKey?: string | number
  payload?: Record<string, unknown>
}

interface ChartTooltipProps {
  active?: boolean
  payload?: readonly ChartTooltipItem[]
  label?: string | number
  title?: string
  valueFormatter?: (item: ChartTooltipItem) => [string, string]
}

export function ChartTooltip({ active, payload, label, title, valueFormatter }: ChartTooltipProps) {
  if (!active || !payload?.length) return null
  const heading = title ?? (label === undefined || label === '' ? '' : String(label))

  return (
    <div className="rounded-xl border border-line/80 bg-surface/95 px-3 py-2.5 shadow-lg shadow-black/5 backdrop-blur-sm">
      {heading ? <p className="mb-2 text-xs font-semibold text-ink">{heading}</p> : null}
      <div className="space-y-1.5">
        {payload.map((item, index) => {
          const [value, name] = valueFormatter
            ? valueFormatter(item)
            : [String(item.value ?? 0), String(item.name ?? item.dataKey ?? '')]
          return (
            <div key={`${String(item.dataKey ?? name)}-${index}`} className="flex items-center justify-between gap-6 text-xs">
              <div className="flex items-center gap-2 text-muted">
                <span className="size-2.5 rounded-[3px]" style={{ backgroundColor: item.color ?? CHART_COLORS.primary }} />
                <span>{name}</span>
              </div>
              <span className="font-semibold tabular-nums text-ink">{value}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value)
}
