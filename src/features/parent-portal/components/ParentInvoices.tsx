import { Badge } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import { EmptyState, LoadingState } from '../../../components/ui/Feedback'
import { Pagination } from '../../../components/ui/Pagination'
import type { ParentInvoice } from '../types'
import {
  effectiveStatusVariant,
  formatMoney,
  invoiceStatusVariant,
  isParentInvoicesEmpty,
  type ParentApiErrorKind,
} from '../utils'
import { ParentErrorState } from './ParentErrorState'

interface ParentInvoicesProps {
  childName: string | null
  invoices: ParentInvoice[] | null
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
  onSelect: (invoice: ParentInvoice) => void
}

export function ParentInvoices({
  childName,
  invoices,
  pagination,
  isLoading,
  errorKind,
  errorMessage,
  onRetry,
  onPageChange,
  onSelect,
}: ParentInvoicesProps) {
  return (
    <Card aria-label="Invoices" className="mb-6 overflow-hidden">
      <div className="border-b border-line bg-canvas/30 px-4 py-4 sm:px-5">
        <h2 className="text-base font-bold text-ink">Invoices</h2>
        <p className="mt-1 text-sm text-muted">
          {childName
            ? `Issued invoices for ${childName}. Draft invoices are not shown.`
            : 'Choose a child to load their invoices.'}
        </p>
      </div>

      <div className="p-4 sm:p-5">
        {!childName ? (
          <EmptyState
            title="No child selected"
            description="Select one of your linked children above to view their invoices."
          />
        ) : isLoading ? (
          <LoadingState label="Loading invoices…" />
        ) : errorKind ? (
          <ParentErrorState
            kind={errorKind}
            message={errorMessage}
            onRetry={onRetry}
            resource="invoices"
            childName={childName}
          />
        ) : invoices && !isParentInvoicesEmpty(invoices) ? (
          <>
            <div className="space-y-3">
              {invoices.map((invoice) => (
                <button
                  key={invoice.id}
                  type="button"
                  onClick={() => onSelect(invoice)}
                  className="group w-full text-left rounded-xl border border-line bg-surface p-4 transition-all hover:border-primary/50 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    
                    {/* Left Side: Identifier */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-ink text-lg">
                          {invoice.invoice_number}
                        </p>
                        {invoice.is_overdue && (
                          <Badge variant="danger">Overdue</Badge>
                        )}
                      </div>
                      <p className="mt-1 text-sm font-medium text-muted truncate">
                        {invoice.fee_structure_name || 'General Fee'}
                      </p>
                      
                      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
                        <div>
                          <span className="block text-xs uppercase tracking-wider font-semibold">Class</span>
                          <span className="text-ink font-medium">{invoice.class_group_name ?? '—'}</span>
                        </div>
                        <div>
                          <span className="block text-xs uppercase tracking-wider font-semibold">Period</span>
                          <span className="text-ink font-medium">{invoice.academic_year} / {invoice.term}</span>
                        </div>
                        <div>
                          <span className="block text-xs uppercase tracking-wider font-semibold">Due Date</span>
                          <span className="text-ink font-medium">{invoice.due_date}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right Side: Financials & Status */}
                    <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 sm:w-48 sm:pl-4 border-t sm:border-t-0 sm:border-l border-line pt-3 sm:pt-0">
                      <div className="text-right">
                        <p className="text-xs text-muted font-semibold uppercase tracking-wider">Outstanding</p>
                        <p className="text-lg font-bold text-danger-600 tabular-nums">
                          {formatMoney(invoice.outstanding_amount, invoice.currency)}
                        </p>
                      </div>
                      <div className="flex gap-1 flex-wrap justify-end">
                        <Badge variant={invoiceStatusVariant(invoice.status)}>
                          {invoice.status.replace(/_/g, ' ')}
                        </Badge>
                        {invoice.effective_status !== invoice.status && (
                          <Badge variant={effectiveStatusVariant(invoice.effective_status)}>
                            {invoice.effective_status.replace(/_/g, ' ')}
                          </Badge>
                        )}
                      </div>
                    </div>

                  </div>
                </button>
              ))}
            </div>
            {pagination && (
              <div className="mt-4 border-t border-line pt-4">
                <Pagination
                  currentPage={pagination.current_page}
                  lastPage={pagination.last_page}
                  perPage={pagination.per_page}
                  total={pagination.total}
                  onPageChange={onPageChange}
                  label="Invoices pagination"
                />
              </div>
            )}
          </>
        ) : (
          <EmptyState
            title="No invoices"
            description={
              childName
                ? `${childName} has no issued invoices yet.`
                : 'Invoices will appear once they are issued.'
            }
          />
        )}
      </div>
    </Card>
  )
}