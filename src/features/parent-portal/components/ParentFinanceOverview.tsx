import { Card } from '../../../components/ui/Card'
import { EmptyState } from '../../../components/ui/Feedback'
import { StatCard } from '../../../components/ui/StatCard'
import type {
  ParentCurrencyBalance,
  ParentOutstandingBalance,
} from '../types'
import {
  formatMoney,
  toOutstandingBalanceDisplay,
  type ParentApiErrorKind,
} from '../utils'
import { ParentErrorState } from './ParentErrorState'

function BalanceRow({ balance }: { balance: ParentCurrencyBalance }) {
  const display = toOutstandingBalanceDisplay(balance.outstanding_balance);

  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-6">
      <div>
        <dt className="text-xs text-muted">Currency</dt>
        <dd className="font-medium text-ink capitalize">{balance.currency}</dd>
      </div>
      <div>
        <dt className="text-xs text-muted">Total invoiced</dt>
        <dd className="font-medium text-ink tabular-nums">
          {formatMoney(balance.total_invoiced, balance.currency)}
        </dd>
      </div>
      <div>
        <dt className="text-xs text-muted">Total paid</dt>
        <dd className="font-medium text-ink tabular-nums">
          {formatMoney(balance.total_paid, balance.currency)}
        </dd>
      </div>
      <div>
        <dt className="text-xs text-muted">Outstanding</dt>
        <dd className={[
          'font-semibold tabular-nums',
          display.variant === 'negative' ? 'text-danger-600' : 'text-muted',
        ].join(' ')}
        >
          {formatMoney(display.value, balance.currency)}
        </dd>
      </div>
      <div>
        <dt className="text-xs text-muted">Invoices</dt>
        <dd className="font-medium text-ink tabular-nums">
          {balance.invoice_count}
        </dd>
      </div>
      <div>
        <dt className="text-xs text-muted">Overdue</dt>
        <dd className={[
          'font-medium tabular-nums',
          balance.overdue_balance !== '0.00'
            ? 'text-danger-600'
            : 'text-muted',
        ].join(' ')}
        >
          {balance.overdue_invoice_count}
        </dd>
      </div>
    </dl>
  )
}

interface ParentFinanceOverviewProps {
  childName: string | null
  balance: ParentOutstandingBalance | null
  isLoading: boolean
  errorKind: ParentApiErrorKind | null
  errorMessage: string | null
  onRetry: () => void
}

export function ParentFinanceOverview({
  childName,
  balance,
  isLoading,
  errorKind,
  errorMessage,
  onRetry,
}: ParentFinanceOverviewProps) {
  return (
    <Card aria-label="Outstanding balance" className="mb-6 p-4 sm:p-5">
      <div className="mb-4">
        <h2 className="text-sm font-bold text-ink">Outstanding balance</h2>
        <p className="mt-0.5 text-xs text-muted">
          {childName
            ? `Authoritative per-currency balance for ${childName}.`
            : 'Choose a child to load their outstanding balance.'}
        </p>
      </div>

      {!childName ? (
        <EmptyState
          title="No child selected"
          description="Select one of your linked children above to view their outstanding balance."
        />
      ) : isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <StatCard
              key={index}
              label="Balance"
              value="—"
              detail="Loading…"
              trendTone="neutral"
            />
          ))}
        </div>
      ) : errorKind ? (
        <ParentErrorState
          kind={errorKind}
          message={errorMessage}
          onRetry={onRetry}
          resource="outstanding-balance"
          childName={childName}
        />
      ) : balance && balance.balances.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {balance.balances.map((currencyBalance) => {
              const display = toOutstandingBalanceDisplay(
                currencyBalance.outstanding_balance,
              );

              return (
                <StatCard
                  key={currencyBalance.currency}
                  label={`${currencyBalance.currency} balance`}
                  value={formatMoney(
                    currencyBalance.outstanding_balance,
                    currencyBalance.currency,
                  )}
                  detail={
                    display.variant === 'negative'
                      ? 'Amount still owed'
                      : 'Fully paid'
                  }
                  trendTone={
                    display.variant === 'negative' ? 'negative' : 'neutral'
                  }
                />
              );
            })}
          </div>
          <div className="mt-4 space-y-2">
            {balance.balances.map((currencyBalance) => (
              <BalanceRow
                key={currencyBalance.currency}
                balance={currencyBalance}
              />
            ))}
          </div>
        </>
      ) : (
        <EmptyState
          title="No outstanding balance"
          description={
            childName
              ? `${childName} has no outstanding balance.`
              : 'Balances will appear once invoices are issued.'
          }
        />
      )}
    </Card>
  )
}
