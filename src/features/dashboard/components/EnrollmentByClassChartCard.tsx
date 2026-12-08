import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card } from '../../../components/ui/Card'
import { Badge } from '../../../components/ui/Badge'
import type { ClassAttendanceSummary } from '../types'
import { ChartCardHeader, ChartEmptyState, ChartTooltip, CHART_COLORS, formatNumber } from './ChartPrimitives'

interface EnrollmentByClassChartCardProps {
  data: ClassAttendanceSummary[]
}

interface ChartRow {
  name: string
  fullName: string
  enrolled: number
  capacity: number
  capacityRaw: number | null
  occupancyRate: number | null
}

function truncateLabel(value: string, max = 18): string {
  return value.length > max ? `${value.slice(0, max - 1)}…` : value
}

function buildRows(data: ClassAttendanceSummary[]): ChartRow[] {
  return data.map((item) => ({
    name: truncateLabel(item.classGroup),
    fullName: item.classGroup,
    enrolled: item.enrolledStudents,
    capacity: item.capacity ?? 0,
    capacityRaw: item.capacity,
    occupancyRate: item.occupancyRate,
  }))
}

function occupancyTone(rate: number | null): string {
  if (rate === null) return 'text-muted'
  if (rate >= 95) return 'text-danger-600'
  if (rate >= 80) return 'text-warning-600'
  return 'text-success-600'
}

export function EnrollmentByClassChartCard({ data }: EnrollmentByClassChartCardProps) {
  const rows = buildRows(data)
  const hasData = rows.length > 0
  const chartHeight = Math.max(280, rows.length * 52)

  return (
    <Card className="p-5 sm:p-6">
      <ChartCardHeader
        title="Enrollment by class group"
        subtitle="Active student assignments compared with class capacity. Occupancy is calculated from enrolled students vs. capacity."
        right={hasData ? <Badge variant="neutral">{rows.length} classes</Badge> : undefined}
      />

      {!hasData ? (
        <ChartEmptyState message="No class group enrollment data available." />
      ) : (
        <div className="space-y-4">
          <div className="w-full" style={{ height: chartHeight }}>
            <ResponsiveContainer height="100%" width="100%">
              <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 8 }} barGap={6}>
                <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="4 4" horizontal={false} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: CHART_COLORS.text }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: CHART_COLORS.text }}
                  width={120}
                />
                <Tooltip
                  cursor={{ fill: 'var(--color-canvas)' }}
                  content={({ active, payload }) => {
                    const row = payload?.[0]?.payload as ChartRow | undefined
                    return (
                      <ChartTooltip
                        active={active}
                        payload={payload as never}
                        title={row?.fullName}
                        valueFormatter={(item) => {
                          if (item.dataKey === 'enrolled') {
                            const occ = row?.occupancyRate
                            const suffix = row?.capacityRaw && row.capacityRaw > 0 && occ !== null && occ !== undefined
                              ? ` (${occ.toFixed(1)}% occupancy)`
                              : row?.capacityRaw === null ? ' (no capacity set)' : ''
                            return [`${formatNumber(Number(item.value ?? 0))}${suffix}`, 'Enrolled students']
                          }
                          if (row?.capacityRaw === null) return ['Not set', 'Capacity']
                          return [formatNumber(Number(item.value ?? 0)), 'Capacity']
                        }}
                      />
                    )
                  }}
                />
                <Bar dataKey="enrolled" name="Enrolled students" fill={CHART_COLORS.primary} radius={[0, 6, 6, 0]} maxBarSize={18} />
                <Bar dataKey="capacity" name="Capacity" fill="#cbd5e1" radius={[0, 6, 6, 0]} maxBarSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
            <div className="flex items-center gap-2">
              <span className="size-2.5 rounded-[3px]" style={{ backgroundColor: CHART_COLORS.primary }} />
              <span>Enrolled students</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="size-2.5 rounded-[3px] bg-slate-300" />
              <span>Capacity</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 border-t border-line pt-4 sm:grid-cols-2 xl:grid-cols-3">
            {rows.map((row) => (
              <div key={row.fullName} className="flex items-center justify-between gap-3 rounded-lg bg-canvas/40 px-3 py-2 text-xs">
                <span className="truncate text-muted" title={row.fullName}>{row.fullName}</span>
                <span className={`shrink-0 font-semibold tabular-nums ${occupancyTone(row.occupancyRate)}`}>
                  {row.capacityRaw && row.occupancyRate !== null ? `${row.occupancyRate.toFixed(1)}%` : 'No capacity'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  )
}
