import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { EmptyState, LoadingState } from '../../../components/ui/Feedback'
import type { ParentInvoice } from '../types'
import {
  effectiveStatusVariant,
  formatMoney,
  invoiceStatusVariant,
  type ParentApiErrorKind,
} from '../utils'
import { ParentErrorState } from './ParentErrorState'

interface ParentInvoiceDetailProps {
  childName: string | null
  invoice: ParentInvoice | null
  isLoading: boolean
  errorKind: ParentApiErrorKind | null
  errorMessage: string | null
  onRetry: () => void
  onBack: () => void
}

export function ParentInvoiceDetail({
  childName,
  invoice,
  isLoading,
  errorKind,
  errorMessage,
  onRetry,
  onBack,
}: ParentInvoiceDetailProps) {
  return (
    <Card aria-label="Invoice detail" className="p-4 sm:p-5">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-ink">Invoice detail</h2>
          <p className="mt-0.5 text-xs text-muted">
            {childName
              ? `Invoice details for ${childName}.`
              : 'Choose a child to view their invoices.'}
          </p>
        </div>
        <Button
          onClick={onBack}
          size="sm"
          variant="ghost"
          disabled={!childName || isLoading || errorKind !== null}
        >
          Back
        </Button>
      </div>

      {!childName || !invoice ? (
        <EmptyState
          title="Invoice not found"
          description={
            childName
              ? `This invoice could not be found for ${childName}.`
              : 'This invoice could not be found.'
          }
        />
      ) : isLoading ? (
        <LoadingState label="Loading invoice…" />
      ) : errorKind ? (
        <ParentErrorState
          kind={errorKind}
          message={errorMessage}
          onRetry={onRetry}
          resource="invoice"
          childName={childName}
        />
      ) : (
        <>
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-muted tracking-wider uppercase">
                Invoice
              </p>
              <p className="text-2xl font-bold text-ink truncate">
                {invoice.invoice_number}
              </p>
              {invoice.fee_structure_name ? (
                <p className="mt-0.5 text-sm text-muted truncate max-w-md">
                  {invoice.fee_structure_name}
                </p>
              ) : null}
            </div>
            <div className="flex flex-col items-end gap-2 sm:flex-row">
              <Badge variant={invoiceStatusVariant(invoice.status)}>
                {invoice.status.replace(/_/g, ' ')}
              </Badge>
              {invoice.effective_status !== invoice.status && (
                <Badge variant={effectiveStatusVariant(invoice.effective_status)}>
                  Effective: {invoice.effective_status.replace(/_/g, ' ')}
                </Badge>
              )}
              {invoice.is_overdue ? (
                <Badge variant="danger">Overdue</Badge>
              ) : null}
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-6">
            <div className="col-span-full sm:col-span-2">
              <dt className="text-xs text-muted">Total amount</dt>
              <dd className="font-semibold text-ink tabular-nums">
                {formatMoney(invoice.total_amount, invoice.currency)}
              </dd>
            </div>
            <div className="col-span-full sm:col-span-2">
              <dt className="text-xs text-muted">Amount paid</dt>
              <dd className="font-medium text-ink tabular-nums">
                {formatMoney(invoice.amount_paid, invoice.currency)}
              </dd>
            </div>
            <div className="col-span-full sm:col-span-2">
              <dt className="text-xs text-muted">Outstanding</dt>
              <dd className="font-semibold tabular-nums text-danger-600">
                {formatMoney(invoice.outstanding_amount, invoice.currency)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Currency</dt>
              <dd className="font-medium text-ink capitalize tabular-nums">
                {invoice.currency}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Due date</dt>
              <dd className="font-medium text-ink">{invoice.due_date}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Issued at</dt>
              <dd className="font-medium text-ink">
                {invoice.issued_at ?? '—'}
              </dd>
            </div>
            <div className="col-span-full sm:col-span-2">
              <dt className="text-xs text-muted">Class group</dt>
              <dd className="font-medium text-ink">
                {invoice.class_group_name ?? '—'}
              </dd>
            </div>
            <div className="col-span-full sm:col-span-2">
              <dt className="text-xs text-muted">Academic year / Term</dt>
              <dd className="font-medium text-ink">
                {invoice.academic_year ?? '—'} / {invoice.term ?? '—'}
              </dd>
            </div>
          </dl>
        </>
      )}
    </Card>
  )
}
