import { useState } from 'react'
import { PageHeader } from '../components/ui/PageHeader'
import { Select } from '../components/ui/Select'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { ErrorState } from '../components/ui/Feedback'
import { AttendanceOverviewCard } from '../features/dashboard/components/AttendanceOverviewCard'
import { AttendanceStatusDonutChartCard } from '../features/dashboard/components/AttendanceStatusDonutChartCard'
import { DashboardStatsGrid } from '../features/dashboard/components/DashboardStatsGrid'
import { EnrollmentByClassChartCard } from '../features/dashboard/components/EnrollmentByClassChartCard'
import { EnrollmentTrendChartCard } from '../features/dashboard/components/EnrollmentTrendChartCard'
import { RecentActivitiesCard } from '../features/dashboard/components/RecentActivitiesCard'
import { StudentOverviewTableCard } from '../features/dashboard/components/StudentOverviewTableCard'
import { useAdminDashboard } from '../features/dashboard/hooks/useAdminDashboard'
import { useAcademicPeriodOptions } from '../features/dashboard/hooks/useAcademicPeriodOptions'
import { transformDashboardResponse } from '../features/dashboard/utils'
import type { DashboardPeriodOption } from '../features/dashboard/types'

type DashboardPeriodValue = 'today' | 'week' | 'month' | 'term' | 'year'

const BASE_PERIODS: Array<DashboardPeriodOption & { value: DashboardPeriodValue }> = [
  { id: 'term-1', value: 'today', label: 'Today', dateRange: "Today's attendance snapshot" },
  { id: 'term-2', value: 'week', label: 'Last 7 days', dateRange: 'Attendance aggregated over the last 7 calendar days' },
  { id: 'full-year', value: 'month', label: 'This month', dateRange: 'Attendance aggregated from the start of this month to today' },
]

function formatCurrency(value: string): string {
  const num = parseFloat(value)
  if (Number.isNaN(num)) return value
  return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num)
}

export function DashboardPage() {
  const [periodId, setPeriodId] = useState<DashboardPeriodValue>('today')
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState<number | null>(null)
  const [selectedAcademicTermId, setSelectedAcademicTermId] = useState<number | null>(null)

  const { years, terms, yearsLoading, termsLoading, yearsError, termsError } = useAcademicPeriodOptions(selectedAcademicYearId)

  const periodOptions: Array<DashboardPeriodOption & { value: DashboardPeriodValue }> = [
    ...BASE_PERIODS,
    ...(selectedAcademicYearId !== null
      ? [{ id: 'full-year' as const, value: 'year' as const, label: 'Selected academic year', dateRange: 'Attendance aggregated within the selected academic year (to date)' }]
      : []),
    ...(selectedAcademicTermId !== null
      ? [{ id: 'term-1' as const, value: 'term' as const, label: 'Selected term', dateRange: 'Attendance aggregated within the selected academic term (to date)' }]
      : []),
  ]

  const selectedPeriod = periodOptions.find((period) => period.value === periodId) ?? periodOptions[0]

  const { data, error, isLoading, retry } = useAdminDashboard({
    period: selectedPeriod.value,
    academicYearId: selectedAcademicYearId ?? undefined,
    academicTermId: selectedAcademicTermId ?? undefined,
  })
  const dataset = data ? transformDashboardResponse(data, selectedPeriod) : null

  const handleAcademicYearChange = (value: string) => {
    const nextYearId = value === '' ? null : Number(value)
    setSelectedAcademicYearId(nextYearId)
    setSelectedAcademicTermId(null)
    if (nextYearId === null) {
      setPeriodId((current) => (current === 'year' || current === 'term' ? 'today' : current))
    } else {
      setPeriodId((current) => (current === 'term' ? 'year' : current))
    }
  }

  const handleAcademicTermChange = (value: string) => {
    if (value === '') {
      setSelectedAcademicTermId(null)
      setPeriodId((current) => (current === 'term' ? 'year' : current))
      return
    }

    const nextTermId = Number(value)
    const term = terms.find((item) => item.id === nextTermId)
    if (term) {
      setSelectedAcademicYearId(term.academic_year_id)
    }
    setSelectedAcademicTermId(nextTermId)
    setPeriodId('term')
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          description="Monitor student enrollment, attendance health, class capacity, and finance using live school data."
          eyebrow="Admin workspace"
          title="Admin Dashboard"
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="rounded-xl border border-line bg-canvas p-5 animate-pulse">
              <div className="h-4 w-3/4 bg-line/50 rounded mb-3" />
              <div className="h-8 w-1/2 bg-line/50 rounded" />
              <div className="h-4 w-1/3 bg-line/50 rounded mt-2" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2 rounded-xl border border-line bg-canvas p-5 animate-pulse h-96" />
          <div className="rounded-xl border border-line bg-canvas p-5 animate-pulse h-96" />
        </div>
        <div className="rounded-xl border border-line bg-canvas p-5 animate-pulse h-96" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader
          description="Monitor student enrollment, attendance health, class capacity, and finance using live school data."
          eyebrow="Admin workspace"
          title="Admin Dashboard"
        />
        <ErrorState
          onRetry={retry}
          title="Failed to load dashboard"
          description={error}
        />
      </div>
    )
  }

  if (!dataset) {
    return (
      <div className="space-y-6">
        <PageHeader
          description="Monitor student enrollment, attendance health, class capacity, and finance using live school data."
          eyebrow="Admin workspace"
          title="Admin Dashboard"
        />
        <ErrorState
          title="No data available"
          description="The dashboard returned no data. Please check the selected period or try again later."
        />
      </div>
    )
  }

  const academicContext = dataset.academicContext
  const currentYear = academicContext?.current_academic_year
  const currentTerm = academicContext?.current_academic_term
  const financeEntries = Object.entries(dataset.financial.outstanding_balance_by_currency)
  const collectedEntries = Object.entries(dataset.financial.collected_this_month_by_currency)
  const todaySnapshot = data?.attendance.today

  return (
    <div className="space-y-6">
      <PageHeader
        description="Monitor student enrollment, attendance health, class capacity, and finance using live school data."
        eyebrow="Admin workspace"
        title="Admin Dashboard"
      />

      <Card className="p-4 sm:p-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-ink">Filters</h2>
              <p className="mt-1 text-xs text-muted">
                Time range controls the attendance summary/trend window. Academic year/term scope all dashboard data to the selected academic period. Selecting a term defaults to the full-term attendance window.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {currentYear ? <Badge variant="info">Current year: {currentYear.name}</Badge> : <Badge variant="neutral">No current academic year</Badge>}
              {currentTerm ? <Badge variant="success">Current term: {currentTerm.name}</Badge> : <Badge variant="neutral">No current term</Badge>}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-muted">Time range</span>
              <Select
                aria-label="Select time range"
                onChange={(event) => setPeriodId(event.target.value as DashboardPeriodValue)}
                value={selectedPeriod.value}
              >
                {periodOptions.map((period) => (
                  <option key={`${period.value}-${period.label}`} value={period.value}>
                    {period.label}
                  </option>
                ))}
              </Select>
              <span className="mt-1 block text-[11px] text-muted">{selectedPeriod.dateRange}</span>
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-medium text-muted">Academic year</span>
              <Select
                aria-label="Select academic year"
                disabled={yearsLoading}
                onChange={(event) => handleAcademicYearChange(event.target.value)}
                value={selectedAcademicYearId === null ? '' : String(selectedAcademicYearId)}
              >
                <option value="">{yearsLoading ? 'Loading academic years...' : 'All academic years'}</option>
                {years.map((year) => (
                  <option key={year.id} value={year.id}>
                    {year.name}{year.is_current ? ' (Current)' : ''}
                  </option>
                ))}
              </Select>
              <span className="mt-1 block text-[11px] text-muted">
                {yearsError ? `Could not load years: ${yearsError}` : (!yearsLoading && years.length === 0 ? 'No academic years available.' : 'Optional academic scope.')}
              </span>
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-medium text-muted">Academic term</span>
              <Select
                aria-label="Select academic term"
                disabled={selectedAcademicYearId === null || termsLoading}
                onChange={(event) => handleAcademicTermChange(event.target.value)}
                value={selectedAcademicTermId === null ? '' : String(selectedAcademicTermId)}
              >
                <option value="">
                  {selectedAcademicYearId === null
                    ? 'Select an academic year first'
                    : termsLoading
                      ? 'Loading terms...'
                      : 'All terms in selected year'}
                </option>
                {terms.map((term) => (
                  <option key={term.id} value={term.id}>
                    {term.name}{term.is_current ? ' (Current)' : ''}
                  </option>
                ))}
              </Select>
              <span className="mt-1 block text-[11px] text-muted">
                {termsError
                  ? `Could not load terms: ${termsError}`
                  : (selectedAcademicYearId !== null && !termsLoading && terms.length === 0
                    ? 'No terms for the selected academic year.'
                    : 'Term selection auto-resolves to its academic year.')}
              </span>
            </label>
          </div>
        </div>
      </Card>

      <DashboardStatsGrid metrics={dataset.kpis} />

      {/* 👇 HERE IS THE FIX: Attendance Overview is now full width 👇 */}
      <div className="w-full">
        <AttendanceOverviewCard
          classSummaries={dataset.classAttendance}
          dailyPoints={dataset.dailyAttendance}
          periodLabel={dataset.period.label}
          totals={dataset.attendanceTotals}
        />
      </div>

      {/* 👇 Finance and Activity are side-by-side BELOW the chart 👇 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-4 sm:p-5 h-full flex flex-col">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-ink">Finance snapshot</h2>
              <p className="mt-1 text-xs text-muted">Currency-aware totals (no currency mixing).</p>
            </div>
          </div>

          <div className="mt-4 space-y-4 flex-1">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted">Outstanding balance</p>
              {financeEntries.length === 0 ? (
                <p className="mt-2 text-sm text-muted">No issued invoice balances.</p>
              ) : (
                <div className="mt-2 space-y-2">
                  {financeEntries.map(([currency, amount]) => (
                    <div key={currency} className="flex items-center justify-between rounded-control border border-line bg-canvas/40 px-3 py-2">
                      <span className="text-xs font-medium text-muted">{currency}</span>
                      <span className="text-sm font-semibold tabular-nums text-ink">{formatCurrency(amount)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted">Collected this month</p>
              {collectedEntries.length === 0 ? (
                <p className="mt-2 text-sm text-muted">No payments collected this month.</p>
              ) : (
                <div className="mt-2 space-y-2">
                  {collectedEntries.map(([currency, amount]) => (
                    <div key={currency} className="flex items-center justify-between rounded-control border border-line bg-canvas/40 px-3 py-2">
                      <span className="text-xs font-medium text-muted">{currency}</span>
                      <span className="text-sm font-semibold tabular-nums text-ink">{formatCurrency(amount)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {todaySnapshot ? (
              <div className="rounded-control border border-line bg-canvas/30 px-3 py-2">
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted">Today&apos;s Attendance (snapshot)</p>
                <p className="mt-1 text-xs text-muted">
                  {todaySnapshot.date} · {todaySnapshot.overall_rate}% rate · {todaySnapshot.recorded_count ?? 0} records (separate from selected-period summary)
                </p>
              </div>
            ) : null}
          </div>
        </Card>

        <RecentActivitiesCard activities={dataset.recentActivities} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <EnrollmentTrendChartCard data={dataset.enrollmentTrends} />
        <AttendanceStatusDonutChartCard totals={dataset.attendanceTotals} />
      </div>

      <EnrollmentByClassChartCard data={dataset.classAttendance} />

      <StudentOverviewTableCard students={dataset.students} />
    </div>
  )
}