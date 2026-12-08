import { Card } from '../../../components/ui/Card'
import { EmptyState, LoadingState } from '../../../components/ui/Feedback'
import { Pagination } from '../../../components/ui/Pagination'
import type { ParentPayment } from '../types'
import {
  formatMoney,
  isParentPaymentsEmpty,
  type ParentApiErrorKind,
} from '../utils'
import { ParentErrorState } from './ParentErrorState'

interface ParentPaymentsProps {
  childName: string | null
  payments: ParentPayment[] | null
  pagination: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  } | null
  isLoading: boolean
  errorKind: ParentApiErrorKind | null
  errorMessage: string | null
  onRetry: () => void
  onPageChange: (page: number) => void
}

export function ParentPayments({
  childName,
  payments,
  pagination,
  isLoading,
  errorKind,
  errorMessage,
  onRetry,
  onPageChange,
}: ParentPaymentsProps) {
  return (
    <Card aria-label="Payments" className="mb-6 overflow-hidden">
      <div className="border-b border-line bg-canvas/30 px-4 py-4 sm:px-5">
        <h2 className="text-base font-bold text-ink">Payment History</h2>
        <p className="mt-1 text-sm text-muted">
          {childName
            ? `Payments recorded against ${childName}'s issued invoices.`
            : 'Choose a child to load their payments.'}
        </p>
      </div>

      <div className="p-4 sm:p-5">
        {!childName ? (
          <EmptyState
            title="No child selected"
            description="Select one of your linked children above to view their payments."
          />
        ) : isLoading ? (
          <LoadingState label="Loading payments…" />
        ) : errorKind ? (
          <ParentErrorState
            kind={errorKind}
            message={errorMessage}
            onRetry={onRetry}
            resource="payments"
            childName={childName}
          />
        ) : payments && !isParentPaymentsEmpty(payments) ? (
          <>
            <div className="overflow-hidden rounded-xl border border-line">
              <div className="hidden bg-canvas/50 px-4 py-3 sm:grid sm:grid-cols-5 sm:gap-4 text-xs font-bold uppercase tracking-wider text-muted">
                <div className="col-span-1">Date Paid</div>
                <div className="col-span-2">Invoice / Reference</div>
                <div className="col-span-1">Method</div>
                <div className="col-span-1 text-right">Amount</div>
              </div>
              
              <div className="divide-y divide-line">
                {payments.map((payment) => (
                  <div key={payment.id} className="flex flex-col gap-2 p-4 sm:grid sm:grid-cols-5 sm:gap-4 sm:items-center">
                    
                    {/* Mobile labels are hidden on desktop via the grid layout */}
                    <div className="flex items-center justify-between sm:block">
                      <span className="text-xs font-bold text-muted sm:hidden">Date</span>
                      <span className="text-sm font-medium text-ink">{payment.paid_at}</span>
                    </div>

                    <div className="flex items-center justify-between sm:block sm:col-span-2">
                      <span className="text-xs font-bold text-muted sm:hidden">Invoice</span>
                      <div className="text-right sm:text-left">
                        <p className="text-sm font-medium text-ink">{payment.invoice_number ?? '—'}</p>
                        <p className="text-xs text-muted truncate">{payment.reference ?? 'No reference'}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:block">
                      <span className="text-xs font-bold text-muted sm:hidden">Method</span>
                      <span className="text-sm font-medium text-ink capitalize">{payment.method ?? '—'}</span>
                    </div>

                    <div className="flex items-center justify-between sm:block">
                      <span className="text-xs font-bold text-muted sm:hidden">Amount</span>
                      <span className="text-sm font-bold text-success-600 tabular-nums sm:block sm:text-right">
                        {formatMoney(payment.amount, payment.currency)}
                      </span>
                    </div>

                  </div>
                ))}
              </div>
            </div>
            
            {pagination && (
              <div className="mt-4 border-t border-line pt-4">
                <Pagination
                  currentPage={pagination.current_page}
                  lastPage={pagination.last_page}
                  perPage={pagination.per_page}
                  total={pagination.total}
                  onPageChange={onPageChange}
                  label="Payments pagination"
                />
              </div>
            )}
          </>
        ) : (
          <EmptyState
            title="No payments"
            description={
              childName
                ? `${childName} has no payments recorded yet.`
                : 'Payments will appear once they are recorded.'
            }
          />
        )}
      </div>
    </Card>
  )
}