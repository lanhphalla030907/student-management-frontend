import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card } from '../../../components/ui/Card'
import { Badge } from '../../../components/ui/Badge'
import type { EnrollmentTrendPoint } from '../types'
import { ChartCardHeader, ChartEmptyState, ChartTooltip, CHART_COLORS, formatNumber } from './ChartPrimitives'

interface EnrollmentTrendChartCardProps {
  data: EnrollmentTrendPoint[]
}

export function EnrollmentTrendChartCard({ data }: EnrollmentTrendChartCardProps) {
  const hasData = data.some((point) => point.newStudents > 0 || point.cumulativeStudents > 0)
  const latest = data[data.length - 1]
  const totalNew = data.reduce((sum, point) => sum + point.newStudents, 0)

  return (
    <Card className="p-5 sm:p-6">
      <ChartCardHeader
        title="Enrollment trend"
        subtitle="Monthly student registrations from real enrollment records. Cumulative shows total registrations up to each month."
        right={hasData ? <Badge variant="info">{formatNumber(totalNew)} new in range</Badge> : undefined}
      />

      {!hasData ? (
        <ChartEmptyState message="No enrollment trend data available for the selected period." />
      ) : (
        <div className="space-y-4">
          <div className="h-[300px] w-full">
            <ResponsiveContainer height="100%" width="100%">
              <AreaChart data={data} margin={{ top: 10, right: 10, bottom: 0, left: -8 }}>
                <defs>
                  <linearGradient id="enrollmentCumulativeFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CHART_COLORS.primary} stopOpacity={0.28} />
                    <stop offset="95%" stopColor={CHART_COLORS.primary} stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="enrollmentNewFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0f766e" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#0f766e" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="4 4" vertical={false} />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: CHART_COLORS.text }}
                  minTickGap={24}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: CHART_COLORS.text }}
                  width={42}
                />
                <Tooltip
                  cursor={{ stroke: CHART_COLORS.grid, strokeDasharray: '4 4' }}
                  content={({ active, payload, label }) => (
                    <ChartTooltip
                      active={active}
                      label={label}
                      payload={payload as never}
                      valueFormatter={(item) => {
                        const name = item.name === 'cumulativeStudents' ? 'Cumulative registrations' : 'New registrations'
                        return [formatNumber(Number(item.value ?? 0)), name]
                      }}
                    />
                  )}
                />
                <Area
                  type="monotone"
                  dataKey="cumulativeStudents"
                  name="cumulativeStudents"
                  stroke={CHART_COLORS.primary}
                  strokeWidth={2.5}
                  fill="url(#enrollmentCumulativeFill)"
                  activeDot={{ r: 4, strokeWidth: 2, fill: 'var(--color-surface)' }}
                  dot={false}
                />
                <Area
                  type="monotone"
                  dataKey="newStudents"
                  name="newStudents"
                  stroke="#0f766e"
                  strokeWidth={2}
                  fill="url(#enrollmentNewFill)"
                  activeDot={{ r: 4, strokeWidth: 2, fill: 'var(--color-surface)' }}
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
            <div className="flex items-center gap-2">
              <span className="size-2.5 rounded-full" style={{ backgroundColor: CHART_COLORS.primary }} />
              <span>Cumulative registrations</span>
              {latest ? <span className="font-medium tabular-nums text-ink">{formatNumber(latest.cumulativeStudents)}</span> : null}
            </div>
            <div className="flex items-center gap-2">
              <span className="size-2.5 rounded-full bg-teal-700" />
              <span>New registrations</span>
              {latest ? <span className="font-medium tabular-nums text-ink">{formatNumber(latest.newStudents)} this month</span> : null}
            </div>
          </div>
        </div>
      )}
    </Card>
  )
}
