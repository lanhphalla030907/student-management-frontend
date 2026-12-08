import { useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Badge } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import type {
  AttendanceSummaryTotals,
  ClassAttendanceSummary,
  DailyAttendancePoint,
} from '../types'
import { ChartCardHeader, ChartEmptyState, ChartTooltip, CHART_COLORS, formatNumber } from './ChartPrimitives'

interface AttendanceOverviewCardProps {
  periodLabel: string
  totals: AttendanceSummaryTotals
  dailyPoints: DailyAttendancePoint[]
  classSummaries: ClassAttendanceSummary[]
}

type AttendanceViewMode = 'daily' | 'classes'

export function AttendanceOverviewCard({
  periodLabel,
  totals,
  dailyPoints,
  classSummaries,
}: AttendanceOverviewCardProps) {
  const [viewMode, setViewMode] = useState<AttendanceViewMode>('daily')

  const breakdownTiles = [
    { label: 'Present', note: '100% weight', count: totals.presentCount, color: CHART_COLORS.success, bg: 'bg-success-50/60', border: 'border-success-100' },
    { label: 'Late', note: '50% weight', count: totals.lateCount, color: CHART_COLORS.warning, bg: 'bg-warning-50/60', border: 'border-warning-100' },
    { label: 'Absent', note: '0% weight', count: totals.absentCount, color: CHART_COLORS.danger, bg: 'bg-danger-50/60', border: 'border-danger-100' },
    { label: 'Excused', note: 'Excluded', count: totals.excusedCount, color: CHART_COLORS.muted, bg: 'bg-canvas/60', border: 'border-line' },
  ]

  return (
    <Card className="flex flex-col overflow-hidden p-5 sm:p-6 xl:col-span-2">
      <ChartCardHeader
        title="Attendance overview"
        subtitle={`${periodLabel} · ${totals.deltaLabel} · ${formatNumber(totals.recordedCount)} recorded attendance rows in the selected period.`}
        right={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success">{totals.overallRate.toFixed(1)}% rate</Badge>
            <div aria-label="Attendance overview mode" className="inline-flex rounded-lg border border-line bg-canvas p-0.5" role="group">
              <button
                aria-pressed={viewMode === 'daily'}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${viewMode === 'daily' ? 'bg-surface text-ink shadow-xs' : 'text-muted hover:text-ink'}`}
                onClick={() => setViewMode('daily')}
                type="button"
              >
                Trend
              </button>
              <button
                aria-pressed={viewMode === 'classes'}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${viewMode === 'classes' ? 'bg-surface text-ink shadow-xs' : 'text-muted hover:text-ink'}`}
                onClick={() => setViewMode('classes')}
                type="button"
              >
                By class
              </button>
            </div>
          </div>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {breakdownTiles.map((tile) => (
          <div className={`rounded-xl border px-3.5 py-3 ${tile.bg} ${tile.border}`} key={tile.label}>
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: tile.color }} />
              <span className="text-[11px] font-medium text-muted">{tile.label}</span>
              <span className="ml-auto text-[10px] text-muted/80">{tile.note}</span>
            </div>
            <p className="mt-2 text-xl font-semibold tracking-tight text-ink tabular-nums">{formatNumber(tile.count)}</p>
          </div>
        ))}
      </div>

      <div className="min-w-0 flex-1">
        {viewMode === 'daily' ? (
          <div>
            {dailyPoints.length === 0 ? (
              <ChartEmptyState message="No attendance trend data for the selected period." />
            ) : (
              <>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer height="100%" width="100%">
                    <BarChart accessibilityLayer barCategoryGap="18%" data={dailyPoints} margin={{ top: 10, right: 8, bottom: 0, left: -8 }}>
                      <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="4 4" vertical={false} />
                      <XAxis axisLine={false} dataKey="day" tick={{ fontSize: 12, fill: CHART_COLORS.text }} tickLine={false} />
                      <YAxis allowDecimals={false} axisLine={false} tick={{ fontSize: 12, fill: CHART_COLORS.text }} tickLine={false} width={42} />
                      <Tooltip
                        cursor={{ fill: 'var(--color-canvas)' }}
                        content={({ active, payload }) => {
                          const datum = payload?.[0]?.payload as DailyAttendancePoint | undefined
                          return (
                            <ChartTooltip
                              active={active}
                              payload={payload as never}
                              title={datum ? `${datum.dateLabel} · ${datum.rate.toFixed(1)}% attendance rate` : undefined}
                              valueFormatter={(item) => {
                                const name = item.dataKey === 'present' ? 'Present' : item.dataKey === 'late' ? 'Late (50% weight)' : 'Absent'
                                return [formatNumber(Number(item.value ?? 0)), name]
                              }}
                            />
                          )
                        }}
                      />
                      <Bar dataKey="present" name="present" fill={CHART_COLORS.success} maxBarSize={34} radius={[6, 6, 0, 0]} />
                      <Bar dataKey="late" name="late" fill={CHART_COLORS.warning} maxBarSize={24} radius={[6, 6, 0, 0]} />
                      <Bar dataKey="absent" name="absent" fill={CHART_COLORS.danger} maxBarSize={24} radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
                    <li className="flex items-center gap-2"><span aria-hidden="true" className="size-2.5 rounded-[3px]" style={{ backgroundColor: CHART_COLORS.success }} />Present</li>
                    <li className="flex items-center gap-2"><span aria-hidden="true" className="size-2.5 rounded-[3px]" style={{ backgroundColor: CHART_COLORS.warning }} />Late (50%)</li>
                    <li className="flex items-center gap-2"><span aria-hidden="true" className="size-2.5 rounded-[3px]" style={{ backgroundColor: CHART_COLORS.danger }} />Absent</li>
                  </ul>
                  <p className="text-xs text-muted">Rate weights: Present 100%, Late 50%, Excused excluded.</p>
                </div>

                <table className="sr-only">
                  <caption>Daily attendance counts for {periodLabel}</caption>
                  <thead>
                    <tr>
                      <th scope="col">Day</th>
                      <th scope="col">Present</th>
                      <th scope="col">Late</th>
                      <th scope="col">Absent</th>
                      <th scope="col">Excused</th>
                      <th scope="col">Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dailyPoints.map((point) => (
                      <tr key={`${point.dateLabel}-${point.day}`}>
                        <th scope="row">{point.dateLabel}</th>
                        <td>{point.present}</td>
                        <td>{point.late}</td>
                        <td>{point.absent}</td>
                        <td>{point.excused}</td>
                        <td>{point.rate.toFixed(1)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {classSummaries.length === 0 ? (
              <ChartEmptyState message="No active class groups found for this filter." />
            ) : (
              classSummaries.map((item) => {
                const barColor =
                  item.recorded === 0 ? 'bg-line' : item.attendanceRate >= 94 ? 'bg-success-600' : item.attendanceRate >= 90 ? 'bg-brand-600' : 'bg-warning-600'
                return (
                  <div className="rounded-xl border border-line p-4 transition-colors hover:bg-canvas/20" key={item.id}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-ink">{item.classGroup}</p>
                          {item.recorded === 0 ? <Badge dot={false} variant="neutral">No records</Badge> : null}
                        </div>
                        <p className="mt-1 text-xs text-muted">
                          Homeroom: {item.homeroomTeacher} · {item.enrolledStudents} enrolled
                          {item.capacity !== null ? ` / ${item.capacity} capacity` : ''}
                          {item.occupancyRate !== null ? ` (${item.occupancyRate.toFixed(1)}% occupied)` : ''}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-semibold tabular-nums text-ink">{item.attendanceRate.toFixed(1)}%</p>
                        <p className="text-[11px] tabular-nums text-muted">{item.present}P · {item.late}L · {item.absent}A · {item.excused}E</p>
                      </div>
                    </div>

                    <div aria-hidden="true" className="mt-3 h-2 w-full overflow-hidden rounded-full bg-canvas">
                      <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${Math.min(100, item.attendanceRate)}%` }} />
                    </div>
                  </div>
                )
              })
            )}
          </div>
        )}
      </div>
    </Card>
  )
}
