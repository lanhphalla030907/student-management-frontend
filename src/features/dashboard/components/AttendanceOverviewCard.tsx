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

interface AttendanceOverviewCardProps {
  periodLabel: string
  totals: AttendanceSummaryTotals
  dailyPoints: DailyAttendancePoint[]
  classSummaries: ClassAttendanceSummary[]
}

type AttendanceViewMode = 'daily' | 'classes'

const barRadius: [number, number, number, number] = [4, 4, 0, 0]
const compactFormatter = new Intl.NumberFormat('en-US')

export function AttendanceOverviewCard({
  periodLabel,
  totals,
  dailyPoints,
  classSummaries,
}: AttendanceOverviewCardProps) {
  const [viewMode, setViewMode] = useState<AttendanceViewMode>('daily')

  const breakdownTiles = [
    {
      label: 'Present (100%)',
      count: totals.presentCount,
      toneClass: 'bg-success-50 border-success-100 text-success-700',
      dotClass: 'bg-success-600',
    },
    {
      label: 'Late (50%)',
      count: totals.lateCount,
      toneClass: 'bg-warning-50 border-warning-100 text-warning-700',
      dotClass: 'bg-warning-600',
    },
    {
      label: 'Absent (0%)',
      count: totals.absentCount,
      toneClass: 'bg-danger-50 border-danger-100 text-danger-700',
      dotClass: 'bg-danger-600',
    },
    {
      label: 'Excused (excluded)',
      count: totals.excusedCount,
      toneClass: 'bg-canvas border-line text-muted',
      dotClass: 'bg-muted',
    },
  ]

  return (
    <Card className="flex flex-col overflow-hidden xl:col-span-2">
      <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold text-ink">
              Attendance overview
            </h2>
            <Badge variant="success">{totals.overallRate.toFixed(1)}% rate</Badge>
          </div>
          <p className="mt-1 text-xs leading-5 text-muted">
            {periodLabel} · {totals.deltaLabel}
          </p>
        </div>

        <div
          aria-label="Attendance overview mode"
          className="inline-flex w-fit rounded-control border border-line bg-canvas p-0.5"
          role="group"
        >
          <button
            aria-pressed={viewMode === 'daily'}
            className={`rounded-[6px] px-3 py-1.5 text-xs font-medium transition-colors ${
              viewMode === 'daily'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-muted hover:text-ink'
            }`}
            onClick={() => setViewMode('daily')}
            type="button"
          >
            Weekly trend
          </button>
          <button
            aria-pressed={viewMode === 'classes'}
            className={`rounded-[6px] px-3 py-1.5 text-xs font-medium transition-colors ${
              viewMode === 'classes'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-muted hover:text-ink'
            }`}
            onClick={() => setViewMode('classes')}
            type="button"
          >
            By class group
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 border-b border-line bg-canvas/40 px-4 py-3.5 sm:grid-cols-4 sm:px-5">
        {breakdownTiles.map((tile) => (
          <div
            className={`rounded-control border px-3 py-2 ${tile.toneClass}`}
            key={tile.label}
          >
            <div className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={`size-2 rounded-full ${tile.dotClass}`}
              />
              <span className="truncate text-[11px] font-medium">
                {tile.label}
              </span>
            </div>
            <p className="mt-1 text-base font-semibold tracking-tight text-ink tabular-nums">
              {compactFormatter.format(tile.count)}
            </p>
          </div>
        ))}
      </div>

      <div className="flex-1 p-4 sm:p-5">
        {viewMode === 'daily' ? (
          <div>
            <div className="h-64 w-full sm:h-72">
              <ResponsiveContainer height="100%" width="100%">
                <BarChart
                  accessibilityLayer
                  barGap={4}
                  data={dailyPoints}
                  margin={{ top: 8, right: 8, bottom: 0, left: -12 }}
                >
                  <CartesianGrid
                    stroke="var(--color-line)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    axisLine={{ stroke: 'var(--color-line)' }}
                    dataKey="day"
                    tick={{ fontSize: 12, fill: 'var(--color-muted)' }}
                    tickLine={false}
                  />
                  <YAxis
                    axisLine={false}
                    tick={{ fontSize: 12, fill: 'var(--color-muted)' }}
                    tickLine={false}
                    width={48}
                  />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--color-surface)',
                      border: '1px solid var(--color-line)',
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                    cursor={{ fill: 'var(--color-canvas)' }}
                    labelFormatter={(_label, payload) => {
                      const datum = payload?.[0]?.payload as
                        | DailyAttendancePoint
                        | undefined
                      return datum
                        ? `${datum.dateLabel} · ${datum.rate.toFixed(1)}% weighted`
                        : ''
                    }}
                    labelStyle={{ color: 'var(--color-ink)', fontWeight: 600 }}
                  />
                  <Bar
                    dataKey="present"
                    fill="var(--color-brand-500)"
                    maxBarSize={28}
                    name="Present"
                    radius={barRadius}
                  />
                  <Bar
                    dataKey="late"
                    fill="var(--color-warning-600)"
                    maxBarSize={18}
                    name="Late (50%)"
                    radius={barRadius}
                  />
                  <Bar
                    dataKey="absent"
                    fill="var(--color-danger-600)"
                    maxBarSize={18}
                    name="Absent"
                    radius={barRadius}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
                <li className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="size-2.5 rounded-sm bg-brand-500"
                  />
                  Present
                </li>
                <li className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="size-2.5 rounded-sm bg-warning-600"
                  />
                  Late (50%)
                </li>
                <li className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="size-2.5 rounded-sm bg-danger-600"
                  />
                  Absent
                </li>
              </ul>
              <p className="text-xs text-muted">
                Present counts 100%, Late 50%, Excused excluded from denominator
              </p>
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
                  <tr key={point.day}>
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
          </div>
        ) : (
          <div className="space-y-4">
            {classSummaries.map((item) => {
              const barColor =
                item.attendanceRate >= 94
                  ? 'bg-success-600'
                  : item.attendanceRate >= 90
                    ? 'bg-brand-600'
                    : 'bg-warning-600'

              return (
                <div
                  className="rounded-control border border-line p-3.5"
                  key={item.id}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-ink">
                          {item.classGroup}
                        </p>
                        <Badge
                          dot={false}
                          variant={item.attendanceWeightEnabled ? 'info' : 'neutral'}
                        >
                          {item.attendanceWeightEnabled
                            ? 'Auto-grade 10%'
                            : 'Grade weight off'}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-muted">
                        Homeroom: {item.homeroomTeacher} · {item.enrolledStudents} students
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-semibold text-ink tabular-nums">
                        {item.attendanceRate.toFixed(1)}%
                      </p>
                      <p className="text-[11px] text-muted tabular-nums">
                        {item.present}P · {item.late}L · {item.absent}A · {item.excused}E
                      </p>
                    </div>
                  </div>

                  <div
                    aria-hidden="true"
                    className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-canvas"
                  >
                    <div
                      className={`h-full rounded-full transition-all ${barColor}`}
                      style={{ width: `${Math.min(100, item.attendanceRate)}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </Card>
  )
}
