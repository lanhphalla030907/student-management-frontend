import { useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import {
  Alert,
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../../components/ui/Feedback'
import { PageHeader } from '../../../components/ui/PageHeader'
import {
  useAcademicYearTerms,
  useAcademicYears,
} from '../../academic-periods/hooks/useAcademicYears'
import { ChartCard } from '../components/ChartCard'
import { DashboardControls } from '../components/DashboardControls'
import { DashboardSummaryCards } from '../components/DashboardSummaryCards'
import { InvoiceStatusDistributionChart } from '../components/InvoiceStatusDistributionChart'
import { MonthlyInvoicedCollectedChart } from '../components/MonthlyInvoicedCollectedChart'
import { useFinancialDashboard } from '../hooks/useFinancialDashboard'
import { formatMonthLabel, toChartNumber } from '../money'

export function FinancialDashboardPage() {
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState('')
  const [selectedAcademicTermId, setSelectedAcademicTermId] = useState('')
  const [asOf, setAsOf] = useState('')
  const [selectedCurrency, setSelectedCurrency] = useState('')

  // 1. Fetch Academic Years
  const academicYears = useAcademicYears({ page: 1, perPage: 100 })
  const academicYearOptions = academicYears.data?.academic_years ?? []
  const selectedAcademicYear =
    academicYearOptions.find(
      (academicYear) =>
        String(academicYear.id) === selectedAcademicYearId,
    ) ??
    academicYearOptions.find((academicYear) => academicYear.is_current) ??
    academicYearOptions[0] ??
    null

  // 2. Fetch Terms for the selected Academic Year
  const academicTerms = useAcademicYearTerms(selectedAcademicYear?.id ?? null)
  const academicTermOptions = academicTerms.data?.academic_terms ?? []
  const selectedAcademicTerm =
    academicTermOptions.find(
      (academicTerm) => String(academicTerm.id) === selectedAcademicTermId,
    ) ?? null

  // 3. Fetch Dashboard Data
  const { data, error, isLoading, retry } = useFinancialDashboard({
    academicYearId: selectedAcademicYear?.id,
    academicTermId: selectedAcademicTerm?.id,
    asOf: asOf || undefined,
  })

  // 4. Process Data
  const currencies = data?.currencies ?? []
  const activeCurrency = currencies.includes(selectedCurrency)
    ? selectedCurrency
    : (currencies[0] ?? '')

  const summary =
    data?.summary.find((entry) => entry.currency === activeCurrency) ?? null
  const statusCounts =
    data?.invoice_status_counts.find(
      (entry) => entry.currency === activeCurrency,
    ) ?? null
  const monthlyPoints = (data?.monthly_series ?? []).filter(
    (point) => point.currency === activeCurrency,
  )

  const hasMonthlyActivity = monthlyPoints.some(
    (point) =>
      toChartNumber(point.invoiced_amount) > 0 ||
      toChartNumber(point.collected_amount) > 0,
  )
  const hasStatusCounts = (statusCounts?.total ?? 0) > 0
  const noData = data !== null && data.currencies.length === 0
  const hasAcademicYears =
    !academicYears.isLoading &&
    !academicYears.error &&
    academicYearOptions.length > 0

  const periodLabel = selectedAcademicYear
    ? `${selectedAcademicYear.name} · ${
        selectedAcademicTerm?.name ?? 'All Terms'
      }`
    : 'Selected academic period'

  const rangeLabel = data
    ? `${formatMonthLabel(data.period.start_month)} – ${formatMonthLabel(
        data.period.end_month,
      )}`
    : 'the selected academic period'

  function handleAcademicYearChange(academicYearId: string): void {
    setSelectedAcademicYearId(academicYearId)
    setSelectedAcademicTermId('')
  }

  return (
    <>
      <PageHeader
        description="Track invoiced versus collected revenue, outstanding balances, and invoice status by currency."
        eyebrow="Financial management"
        title="Financial dashboard"
        actions={
          <Button
            type="button"
            variant="secondary"
            onClick={retry}
            disabled={isLoading || !hasAcademicYears}
          >
            Refresh Data
          </Button>
        }
      />

      {/* --- 1. Global Loading / Setup States --- */}
      {academicYears.isLoading ? (
        <Card>
          <LoadingState label="Loading academic years…" />
        </Card>
      ) : academicYears.error ? (
        <Card>
          <ErrorState
            description={academicYears.error}
            onRetry={academicYears.retry}
            title="Academic periods unavailable"
          />
        </Card>
      ) : !hasAcademicYears ? (
        <Card>
          <EmptyState
            description="Financial reports are grouped by academic year and term. Create an academic year in Academic Periods before using the financial dashboard."
            title="Set up an academic year first"
          />
        </Card>
      ) : (
        <>
          {/* --- 2. Controls (Filters) --- */}
          <DashboardControls
            academicTerms={academicTermOptions}
            academicTermsError={academicTerms.error}
            academicTermsLoading={academicTerms.isLoading}
            academicYears={academicYearOptions}
            asOf={asOf}
            currencies={currencies}
            onAcademicTermChange={setSelectedAcademicTermId}
            onAcademicYearChange={handleAcademicYearChange}
            onAsOfChange={setAsOf}
            onClearAsOf={() => setAsOf('')}
            onCurrencyChange={setSelectedCurrency}
            onRetryAcademicTerms={academicTerms.retry}
            resolvedAsOf={data?.as_of ?? ''}
            selectedAcademicTermId={
              selectedAcademicTerm
                ? String(selectedAcademicTerm.id)
                : ''
            }
            selectedAcademicYearId={
              selectedAcademicYear
                ? String(selectedAcademicYear.id)
                : ''
            }
            selectedCurrency={activeCurrency}
          />

          {/* --- 3. Dashboard Data States --- */}
          {error ? (
            <Card className="mt-6">
              <ErrorState
                description={error}
                onRetry={retry}
                title="Financial dashboard unavailable"
              />
            </Card>
          ) : noData ? (
            <Card className="mt-6">
              <EmptyState
                description={`No invoices or payments were recorded for ${periodLabel}.`}
                title="No financial data for this period"
              />
            </Card>
          ) : (
            <div className="mt-6 space-y-6">
              {/* Top Stats */}
              <DashboardSummaryCards
                asOf={data?.as_of ?? ''}
                isLoading={isLoading}
                periodLabel={periodLabel}
                summary={summary}
              />

              {/* Charts Grid */}
              <div className="grid gap-6 xl:grid-cols-3">
                <ChartCard
                  className="xl:col-span-2"
                  empty={!isLoading && !hasMonthlyActivity}
                  emptyDescription={`No invoices or payments were recorded for ${periodLabel}.`}
                  emptyTitle="No activity in this period"
                  isLoading={isLoading}
                  scope={`Invoiced vs collected · ${rangeLabel}`}
                  title="Monthly invoiced vs collected"
                >
                  {data ? (
                    <MonthlyInvoicedCollectedChart
                      currency={activeCurrency}
                      points={monthlyPoints}
                    />
                  ) : null}
                </ChartCard>

                <ChartCard
                  empty={!isLoading && !hasStatusCounts}
                  emptyDescription="Invoice statuses will appear here once invoices exist for the selected period."
                  emptyTitle="No invoices yet"
                  isLoading={isLoading}
                  scope={`Mutually exclusive statuses · ${periodLabel} · as of ${
                    data?.as_of ?? 'today'
                  }`}
                  title="Invoice status distribution"
                >
                  {statusCounts ? (
                    <InvoiceStatusDistributionChart counts={statusCounts} />
                  ) : null}
                </ChartCard>
              </div>
            </div>
          )}
        </>
      )}
    </>
  )
}