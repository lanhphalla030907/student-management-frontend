import { useMemo, useState } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
import {
  Alert,
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../../components/ui/Feedback'
import { FormField } from '../../../components/ui/FormField'
import { Select } from '../../../components/ui/Select'
import { StatCardSkeleton, TableSkeleton } from '../../../components/ui/Skeleton'
import type { ClassGroup } from '../../class-groups/types'
import {
  buildMonthlyCalendarDays,
  buildMonthlySummaryMetrics,
  isMonthlySummaryEmpty,
  MONTH_OPTIONS,
  type MonthlyCalendarDayRow,
} from '../attendance-utils'
import type { useMonthlyAttendance } from '../hooks/useMonthlyAttendance'
import { generateMonthlyAttendancePDF } from './attendance-pdf' // 👈 Import PDF function

type BreakdownFilter = 'all' | 'recorded'

interface MonthlyAttendanceReportProps {
  classGroups: ClassGroup[] | null
  isLoadingClassGroups: boolean
  classGroupsError: string | null
  retryClassGroups: () => void
  selectedClassGroupId: string
  onSelectClassGroup: (value: string) => void
  monthly: ReturnType<typeof useMonthlyAttendance>
}

function formatWeekday(dateString: string): string {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString)
  if (!parts) {
    return ''
  }

  const utcDate = new Date(
    Date.UTC(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])),
  )
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(utcDate)
}

export function MonthlyAttendanceReport({
  classGroups,
  isLoadingClassGroups,
  classGroupsError,
  retryClassGroups,
  selectedClassGroupId,
  onSelectClassGroup,
  monthly,
}: MonthlyAttendanceReportProps) {
  const [breakdownFilter, setBreakdownFilter] =
    useState<BreakdownFilter>('all')

  const yearOptions = monthly.yearOptions

  const selectedGroup =
    classGroups?.find((group) => String(group.id) === selectedClassGroupId) ??
    null
    
  const selectedMonthLabel =
    MONTH_OPTIONS.find((option) => option.value === monthly.selectedMonth)
      ?.label ?? monthly.selectedMonth

  const monthlySummary = monthly.monthlySummary
  
  const metrics = useMemo(
    () => (monthlySummary ? buildMonthlySummaryMetrics(monthlySummary) : []),
    [monthlySummary],
  )
  
  const calendarDays = useMemo(
    () =>
      monthlySummary
        ? buildMonthlyCalendarDays(
            monthlySummary.month,
            monthlySummary.daily_breakdown,
          )
        : [],
    [monthlySummary],
  )
  
  const visibleDays = useMemo(
    () =>
      breakdownFilter === 'recorded'
        ? calendarDays.filter((day) => day.hasRecords)
        : calendarDays,
    [breakdownFilter, calendarDays],
  )
  
  const isSummaryEmpty = monthlySummary
    ? isMonthlySummaryEmpty(monthlySummary)
    : false

  /* ---------- Table Columns ---------- */

  const columns: TableColumn<MonthlyCalendarDayRow>[] = [
    {
      key: 'date',
      header: 'Date',
      render: (row) => (
        <div className="flex items-center gap-2 whitespace-nowrap">
          <span
            className={
              row.hasRecords ? 'font-medium text-ink' : 'text-muted'
            }
          >
            {row.date}
          </span>
          <span className="text-xs text-muted">{formatWeekday(row.date)}</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Day status',
      render: (row) =>
        row.hasRecords ? (
          <Badge variant="success">Recorded</Badge>
        ) : (
          <Badge variant="neutral">No records</Badge>
        ),
    },
    {
      key: 'present',
      header: 'Present',
      className: 'tabular-nums text-center',
      render: (row) =>
        row.hasRecords ? (
          <span className="font-medium text-ink">{row.present}</span>
        ) : (
          <span className="text-muted">—</span>
        ),
    },
    {
      key: 'absent',
      header: 'Absent',
      className: 'tabular-nums text-center',
      render: (row) =>
        row.hasRecords ? (
          <span className="font-medium text-ink">{row.absent}</span>
        ) : (
          <span className="text-muted">—</span>
        ),
    },
    {
      key: 'late',
      header: 'Late',
      className: 'tabular-nums text-center',
      render: (row) =>
        row.hasRecords ? (
          <span className="font-medium text-ink">{row.late}</span>
        ) : (
          <span className="text-muted">—</span>
        ),
    },
    {
      key: 'excused',
      header: 'Excused',
      className: 'tabular-nums text-center',
      render: (row) =>
        row.hasRecords ? (
          <span className="font-medium text-ink">{row.excused}</span>
        ) : (
          <span className="text-muted">—</span>
        ),
    },
    {
      key: 'total_records',
      header: 'Total',
      className: 'tabular-nums text-center',
      render: (row) =>
        row.hasRecords ? (
          <span className="font-semibold text-ink">{row.total_records}</span>
        ) : (
          <span className="text-muted">—</span>
        ),
    },
  ]

  return (
    <>
      {/* =========================================================
          STEP 1 — Context / filters
          ========================================================= */}
      <Card className="mb-6 p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-3">
          <span
            aria-hidden
            className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-xs font-bold text-surface"
          >
            1
          </span>
          <div>
            <h2 className="text-sm font-bold text-ink">
              Choose class group &amp; month
            </h2>
            <p className="text-xs text-muted">
              Review monthly attendance totals and daily breakdown for the
              selected period.
            </p>
          </div>
        </div>

        {isLoadingClassGroups ? (
          <LoadingState label="Loading assigned class groups…" />
        ) : classGroupsError ? (
          <ErrorState
            title="Class groups could not be loaded"
            description={classGroupsError}
            onRetry={retryClassGroups}
          />
        ) : classGroups?.length === 0 ? (
          <EmptyState
            title="No assigned class groups"
            description="You do not have a class group available for attendance reports."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            <FormField label="Class group" htmlFor="monthly-class-group">
              <Select
                id="monthly-class-group"
                value={selectedClassGroupId}
                onChange={(event) =>
                  onSelectClassGroup(event.currentTarget.value)
                }
              >
                <option value="">Select a class group</option>
                {classGroups?.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name} ({group.code})
                    {group.status !== 'active' ? ' — Inactive' : ''}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField label="Month" htmlFor="monthly-report-month">
              <Select
                id="monthly-report-month"
                value={monthly.selectedMonth}
                onChange={(event) =>
                  monthly.setSelectedMonth(event.currentTarget.value)
                }
              >
                {MONTH_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField label="Year" htmlFor="monthly-report-year">
              <Select
                id="monthly-report-year"
                value={monthly.selectedYear}
                onChange={(event) =>
                  monthly.setSelectedYear(event.currentTarget.value)
                }
              >
                {yearOptions.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>
        )}
      </Card>

      {/* =========================================================
          STEP 2 — Results (Only if context is valid)
          ========================================================= */}
      {!monthly.hasContext && classGroups && classGroups.length > 0 ? (
        <Card className="border-dashed p-8">
          <div className="mx-auto max-w-md text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-ink/5 text-ink">
              <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                <path
                  d="M8 7h10M8 12h10M8 17h6M4 7h.01M4 12h.01M4 17h.01"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <h3 className="text-base font-bold text-ink">
              No report selected
            </h3>
            <p className="mt-1 text-sm text-muted">
              Choose a class group, month, and year above to load the monthly
              attendance report.
            </p>
          </div>
        </Card>
      ) : null}

      {monthly.hasContext && selectedGroup && (
        <>
          {/* Summary Card */}
          <Card aria-label="Monthly attendance summary" className="mb-6 p-4 sm:p-5">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-bold text-ink">
                  Monthly attendance summary
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  {monthlySummary
                    ? `${monthlySummary.class_group.name} (${monthlySummary.class_group.code}) · ${selectedMonthLabel} ${monthly.selectedYear}`
                    : `${selectedGroup.name} (${selectedGroup.code}) · ${selectedMonthLabel} ${monthly.selectedYear}`}
                </p>
              </div>
              
              {/* Badges & Download Button */}
              {monthlySummary && (
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="neutral">
                    {monthlySummary.summary.total_records} total records
                  </Badge>
                  <Badge
                    variant={
                      monthlySummary.summary.total_records === 0
                        ? 'neutral'
                        : monthlySummary.summary.attendance_percentage >= 80
                          ? 'success'
                          : 'warning'
                    }
                  >
                    {monthlySummary.summary.attendance_percentage}% rate
                  </Badge>
                  <Button
                    size="sm"
                    type="button"
                    variant="secondary"
                    onClick={() =>
                      generateMonthlyAttendancePDF(
                        monthlySummary,
                        selectedMonthLabel,
                        monthly.selectedYear,
                        visibleDays,
                      )
                    }
                  >
                    Download PDF
                  </Button>
                </div>
              )}
            </div>

            {monthly.isLoadingMonthly ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {Array.from({ length: 6 }, (_, index) => (
                  <StatCardSkeleton key={index} />
                ))}
              </div>
            ) : monthly.monthlyForbidden ? (
              <ErrorState
                title="Monthly report access denied"
                description={
                  monthly.monthlyForbiddenMessage ||
                  'You do not have permission to view monthly attendance for this class group and period.'
                }
                onRetry={monthly.retry}
              />
            ) : monthly.monthlyError ? (
              <ErrorState
                title="Monthly report could not be loaded"
                description={monthly.monthlyError}
                onRetry={monthly.retry}
              />
            ) : monthlySummary ? (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                  {metrics.map((metric) => (
                    <div
                      key={metric.key}
                      className="rounded-card border border-line bg-canvas/50 p-3.5"
                    >
                      <Badge variant={metric.variant}>{metric.label}</Badge>
                      <p className="mt-2.5 text-2xl font-semibold tracking-tight text-ink tabular-nums">
                        {metric.value}
                      </p>
                      <p className="mt-1 text-xs text-muted">{metric.detail}</p>
                    </div>
                  ))}
                </div>
                {isSummaryEmpty && (
                  <Alert className="mt-4" tone="info">
                    No attendance records were found for{' '}
                    {monthlySummary.class_group.name} in {selectedMonthLabel}{' '}
                    {monthly.selectedYear}. Total records and attendance rate
                    are 0.
                  </Alert>
                )}
              </>
            ) : null}
          </Card>

          {/* Daily Breakdown Card */}
          <Card className="overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-line/50 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div>
                <h2 className="font-bold text-ink">Daily breakdown</h2>
                <p className="mt-1 text-xs text-muted">
                  Days with recorded attendance are marked green; days with no
                  records show “—” rather than zero counts.
                </p>
              </div>
              {monthlySummary && (
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="neutral">
                    {monthlySummary.daily_breakdown.length} of{' '}
                    {calendarDays.length} days recorded
                  </Badge>
                  <div
                    role="group"
                    aria-label="Filter daily breakdown"
                    className="inline-flex rounded-lg border border-line bg-canvas p-0.5"
                  >
                    <Button
                      size="sm"
                      type="button"
                      variant={
                        breakdownFilter === 'all' ? 'primary' : 'ghost'
                      }
                      onClick={() => setBreakdownFilter('all')}
                    >
                      All days ({calendarDays.length})
                    </Button>
                    <Button
                      size="sm"
                      type="button"
                      variant={
                        breakdownFilter === 'recorded' ? 'primary' : 'ghost'
                      }
                      onClick={() => setBreakdownFilter('recorded')}
                    >
                      Recorded ({monthlySummary.daily_breakdown.length})
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {monthly.isLoadingMonthly ? (
              <TableSkeleton columns={7} rows={6} />
            ) : monthly.monthlyForbidden || monthly.monthlyError ? (
              <EmptyState
                title="Daily breakdown unavailable"
                description="Resolve the error above or select another class group and month."
              />
            ) : monthlySummary ? (
              visibleDays.length === 0 ? (
                <EmptyState
                  title="No recorded days in this month"
                  description={`No attendance was recorded in ${selectedMonthLabel} ${monthly.selectedYear}. Switch to "All days" to inspect the full calendar month.`}
                />
              ) : (
                <DataTable
                  caption={`Daily attendance breakdown for ${monthlySummary.class_group.name} (${monthlySummary.month})`}
                  columns={columns}
                  rows={visibleDays}
                  getRowKey={(row) => row.date}
                  rowClassName={(row) =>
                    row.hasRecords ? '' : 'bg-ink/[0.015] text-muted'
                  }
                />
              )
            ) : null}
          </Card>
        </>
      )}
    </>
  )
}