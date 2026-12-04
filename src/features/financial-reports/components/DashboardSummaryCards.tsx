import { StatCard } from '../../../components/ui/StatCard'
import { StatCardSkeleton } from '../../../components/ui/Skeleton'
import { formatCurrencyAmount } from '../money'
import type { FinancialDashboardSummary } from '../types'

interface DashboardSummaryCardsProps {
  summary: FinancialDashboardSummary | null
  asOf: string
  isLoading: boolean
  periodLabel: string
}

export function DashboardSummaryCards({
  summary,
  asOf,
  isLoading,
  periodLabel,
}: DashboardSummaryCardsProps) {
  const asOfLabel = asOf || 'today'
  const currency = summary?.currency ?? ''

  const cards = [
    {
      label: 'Total Invoiced',
      value: summary
        ? formatCurrencyAmount(summary.total_invoiced, currency)
        : '—',
      detail: 'Issued invoices in period',
    },
    {
      label: 'Total Collected',
      value: summary
        ? formatCurrencyAmount(summary.total_collected, currency)
        : '—',
      detail: 'Payments received in period',
    },
    {
      label: 'Outstanding Balance',
      value: summary
        ? formatCurrencyAmount(summary.outstanding_balance, currency)
        : '—',
      detail: 'Outstanding for selected period',
    },
    {
      label: 'Overdue Amount',
      value: summary
        ? formatCurrencyAmount(summary.overdue_amount, currency)
        : '—',
      detail: `Overdue as of ${asOfLabel}`,
    },
  ]

  return (
    <>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="text-sm font-semibold text-ink">Financial summary</h2>
        <p className="text-xs leading-5 text-muted">
          {periodLabel} · overdue as of {asOfLabel}
        </p>
      </div>

      <section
        aria-label="Financial summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {isLoading
          ? cards.map((card) => <StatCardSkeleton key={card.label} />)
          : cards.map((card) => (
              <StatCard
                detail={
                  summary
                    ? card.detail
                    : 'No summary is available for this currency.'
                }
                key={card.label}
                label={card.label}
                value={card.value}
              />
            ))}
      </section>
    </>
  )
}
