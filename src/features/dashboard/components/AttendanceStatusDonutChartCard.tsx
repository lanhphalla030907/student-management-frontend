import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { Card } from '../../../components/ui/Card'
import { Badge } from '../../../components/ui/Badge'
import type { AttendanceSummaryTotals } from '../types'
import { ChartCardHeader, ChartEmptyState, ChartTooltip, CHART_COLORS, formatNumber } from './ChartPrimitives'

interface AttendanceStatusDonutChartCardProps {
  totals: AttendanceSummaryTotals
}

export function AttendanceStatusDonutChartCard({ totals }: AttendanceStatusDonutChartCardProps) {
  const data = [
    { key: 'present', name: 'Present', value: totals.presentCount, color: CHART_COLORS.success },
    { key: 'late', name: 'Late', value: totals.lateCount, color: CHART_COLORS.warning },
    { key: 'absent', name: 'Absent', value: totals.absentCount, color: CHART_COLORS.danger },
    { key: 'excused', name: 'Excused', value: totals.excusedCount, color: CHART_COLORS.muted },
  ]

  const totalRecords = totals.recordedCount
  const hasData = totalRecords > 0

  return (
    <Card className="p-5 sm:p-6">
      <ChartCardHeader
        title="Attendance status distribution"
        subtitle={`${totals.deltaLabel}. Attendance rate excludes Excused (Present 100%, Late 50%, Absent 0%).`}
        right={hasData ? <Badge variant="success">{totals.overallRate.toFixed(1)}% rate</Badge> : undefined}
      />

      {!hasData ? (
        <ChartEmptyState message={`No attendance records for the selected period (${totals.deltaLabel}).`} />
      ) : (
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(0,260px)_1fr]">
          <div className="relative mx-auto h-[260px] w-full max-w-[260px]">
            <ResponsiveContainer height="100%" width="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={78}
                  outerRadius={108}
                  paddingAngle={3}
                  cornerRadius={6}
                  stroke="var(--color-surface)"
                  strokeWidth={3}
                >
                  {data.map((entry) => (
                    <Cell key={entry.key} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => (
                    <ChartTooltip
                      active={active}
                      payload={payload as never}
                      title={String((payload?.[0]?.payload as { name?: string } | undefined)?.name ?? '')}
                      valueFormatter={(item) => {
                        const numeric = Number(item.value ?? 0)
                        const pct = totalRecords > 0 ? ((numeric / totalRecords) * 100).toFixed(1) : '0.0'
                        return [`${formatNumber(numeric)} (${pct}%)`, String(item.name ?? '')]
                      }}
                    />
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-semibold tracking-tight text-ink tabular-nums">{totals.overallRate.toFixed(1)}%</span>
              <span className="mt-1 text-xs font-medium text-muted">Attendance rate</span>
              <span className="mt-1 text-[11px] text-muted tabular-nums">{formatNumber(totalRecords)} records</span>
            </div>
          </div>

          <div className="space-y-3">
            {data.map((item) => {
              const pct = totalRecords > 0 ? (item.value / totalRecords) * 100 : 0
              return (
                <div key={item.key} className="flex items-center gap-3">
                  <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="font-medium text-ink">{item.name}</span>
                      <div className="flex items-center gap-3 tabular-nums">
                        <span className="text-muted">{formatNumber(item.value)}</span>
                        <span className="w-12 text-right font-medium text-ink">{pct.toFixed(1)}%</span>
                      </div>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-canvas">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: item.color }} />
                    </div>
                  </div>
                </div>
              )
            })}

            <div className="mt-2 rounded-xl border border-line bg-canvas/30 px-3 py-2.5 text-xs text-muted">
              <span className="font-medium text-ink">Rate formula:</span> (Present + Late × 0.5) ÷ (Present + Late + Absent). Excused excluded.
            </div>
          </div>
        </div>
      )}
    </Card>
  )
}
