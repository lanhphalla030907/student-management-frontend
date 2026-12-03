import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
import {
  Alert,
  EmptyState,
  ErrorState,
} from '../../../components/ui/Feedback'
import { PageHeader } from '../../../components/ui/PageHeader'
import { Pagination } from '../../../components/ui/Pagination'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import { PaymentForm } from '../../payments/components/PaymentForm'
import { useInvoicePayments } from '../../payments/hooks/useInvoicePayments'
import type { Payment } from '../../payments/types'
import { issueInvoice } from '../invoices-api'
import { useInvoice } from '../hooks/useInvoice'

const paymentColumns: TableColumn<Payment>[] = [
  {
    key: 'id',
    header: 'Payment',
    render: (payment) => (
      <Link
        className="font-medium text-primary hover:underline"
        to={`/payments/${payment.id}`}
      >
        Payment #{payment.id}
      </Link>
    ),
  },
  {
    key: 'amount',
    header: 'Amount',
    render: (payment) => (
      <span className="whitespace-nowrap font-medium text-ink tabular-nums">
        {payment.amount} {payment.currency}
      </span>
    ),
  },
  {
    key: 'method',
    header: 'Method',
    render: (payment) => <span className="text-muted">{payment.method}</span>,
  },
  {
    key: 'paid_at',
    header: 'Paid at',
    className: 'whitespace-nowrap text-muted',
    render: (payment) => payment.paid_at,
  },
]

function statusVariant(
  status: string,
): 'neutral' | 'success' | 'warning' | 'danger' {
  if (status === 'paid') {
    return 'success'
  }
  if (status === 'overdue') {
    return 'danger'
  }
  if (status === 'partially_paid') {
    return 'warning'
  }
  return 'neutral'
}

export function InvoiceDetailPage() {
  const { id: routeId } = useParams()
  const parsedId = Number(routeId)
  const id =
    Number.isInteger(parsedId) && parsedId > 0 ? parsedId : null
  const { data, error, isLoading, retry } = useInvoice(id)
  const [paymentPage, setPaymentPage] = useState(1)
  const [isPaymentFormOpen, setIsPaymentFormOpen] = useState(false)
  const [paymentSuccess, setPaymentSuccess] = useState<string | null>(null)
  const paymentHistory = useInvoicePayments(id, paymentPage, 10)
  const [confirmIssue, setConfirmIssue] = useState(false)
  const [issueError, setIssueError] = useState<string | null>(null)
  const [isIssuing, setIsIssuing] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  if (id === null) {
    return (
      <ErrorState
        title="Invoice not found"
        description="The invoice ID is invalid."
      />
    )
  }

  async function handleIssue(): Promise<void> {
    if (!data || isIssuing) {
      return
    }

    setIsIssuing(true)
    setIssueError(null)
    try {
      await issueInvoice(data.id)
      setConfirmIssue(false)
      setSuccessMessage('Invoice issued successfully.')
      retry()
    } catch (failure) {
      setIssueError(
        failure instanceof Error
          ? failure.message
          : 'The invoice could not be issued. Please try again.',
      )
    } finally {
      setIsIssuing(false)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Financial management"
        title={data?.invoice_number ?? 'Invoice details'}
        description="Review the invoice, backend-calculated balance, and payment history."
        actions={
          <div className="flex flex-wrap gap-2">
            {data &&
              data.status !== 'draft' &&
              data.outstanding_amount !== '0.00' && (
                <Button
                  type="button"
                  onClick={() => {
                    setPaymentSuccess(null)
                    setIsPaymentFormOpen(true)
                  }}
                >
                  Record payment
                </Button>
              )}
            <Link
              className="inline-flex min-h-10 items-center justify-center rounded-control border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas"
              to="/invoices"
            >
              Back to invoices
            </Link>
          </div>
        }
      />

      {successMessage && (
        <Alert className="mb-5" tone="success">
          {successMessage}
        </Alert>
      )}
      {paymentSuccess && (
        <Alert className="mb-5" tone="success">
          {paymentSuccess}
        </Alert>
      )}
      {confirmIssue && data && (
        <Alert className="mb-5" tone="warning">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">
                Issue invoice {data.invoice_number}?
              </p>
              <p className="mt-1 text-xs">
                Only draft invoices can be issued.
              </p>
              {issueError && <p className="mt-2 text-xs">{issueError}</p>}
            </div>
            <div className="flex shrink-0 gap-2">
              <Button
                loading={isIssuing}
                size="sm"
                type="button"
                onClick={() => void handleIssue()}
              >
                Issue invoice
              </Button>
              <Button
                disabled={isIssuing}
                size="sm"
                type="button"
                variant="secondary"
                onClick={() => setConfirmIssue(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        </Alert>
      )}
      {isLoading ? (
        <Card className="p-5">
          <p className="text-sm text-muted" role="status">
            Loading invoice…
          </p>
        </Card>
      ) : error ? (
        <Card className="p-5">
          <ErrorState
            title="Invoice could not be loaded"
            description={error}
            onRetry={retry}
          />
        </Card>
      ) : data ? (
        <>
          <Card className="mb-5 grid gap-5 p-5 sm:grid-cols-2 xl:grid-cols-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Status
              </p>
              <div className="mt-2">
                <Badge variant={statusVariant(data.effective_status)}>
                  {data.effective_status.replace('_', ' ')}
                </Badge>
              </div>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Student
              </p>
              <Link
                className="mt-1 block font-medium text-primary hover:underline"
                to={`/students/${data.student.id}`}
              >
                {data.student.name}
              </Link>
              <p className="mt-1 text-xs text-muted">{data.student.email}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Fee structure
              </p>
              <Link
                className="mt-1 block font-medium text-primary hover:underline"
                to={`/fee-structures/${data.fee_structure.id}`}
              >
                {data.fee_structure.name}
              </Link>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Class group and period
              </p>
              <p className="mt-1 font-medium text-ink">
                {data.class_group.name} ({data.class_group.code})
              </p>
              <p className="mt-1 text-xs text-muted">
                {data.academic_year} · {data.term}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Total invoiced
              </p>
              <p className="mt-1 font-medium text-ink tabular-nums">
                {data.total_amount} {data.currency}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Total paid
              </p>
              <p className="mt-1 font-medium text-ink tabular-nums">
                {data.amount_paid} {data.currency}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Outstanding balance
              </p>
              <p className="mt-1 font-semibold text-ink tabular-nums">
                {data.outstanding_amount} {data.currency}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Due date
              </p>
              <p className="mt-1 font-medium text-ink">{data.due_date}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Issued
              </p>
              <p className="mt-1 font-medium text-ink">
                {data.issued_at ?? 'Not issued'}
              </p>
            </div>
          </Card>
          <div className="flex flex-wrap gap-2">
            {data.status === 'draft' && (
              <Button
                type="button"
                onClick={() => {
                  setIssueError(null)
                  setConfirmIssue(true)
                }}
              >
                Issue invoice
              </Button>
            )}
            <Link
              className="inline-flex min-h-10 items-center justify-center rounded-control border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas"
              to={`/payments?invoice_id=${data.id}`}
            >
              View payment history
            </Link>
          </div>
          {isPaymentFormOpen && data.status !== 'draft' && (
            <PaymentForm
              invoice={data}
              onCancel={() => setIsPaymentFormOpen(false)}
              onSaved={() => {
                setIsPaymentFormOpen(false)
                setPaymentSuccess('Payment recorded successfully.')
                retry()
                paymentHistory.retry()
              }}
            />
          )}
          <Card className="mt-5 overflow-hidden">
            <div className="border-b border-line px-4 py-3.5">
              <h2 className="font-semibold text-ink">Payment history</h2>
            </div>
            {paymentHistory.isLoading ? (
              <TableSkeleton columns={4} rows={3} />
            ) : paymentHistory.error ? (
              <div className="p-5">
                <ErrorState
                  title="Payment history could not be loaded"
                  description={paymentHistory.error}
                  onRetry={paymentHistory.retry}
                />
              </div>
            ) : paymentHistory.data?.payments.length === 0 ? (
              <EmptyState
                title="No payments recorded"
                description="Payments recorded against this invoice will appear here."
              />
            ) : paymentHistory.data ? (
              <>
                <DataTable
                  caption={`Payments for invoice ${data.invoice_number}`}
                  columns={paymentColumns}
                  getRowKey={(payment) => payment.id}
                  rows={paymentHistory.data.payments}
                />
                <Pagination
                  currentPage={paymentHistory.data.pagination.current_page}
                  label="Invoice payment pagination"
                  lastPage={paymentHistory.data.pagination.last_page}
                  onPageChange={setPaymentPage}
                  perPage={paymentHistory.data.pagination.per_page}
                  total={paymentHistory.data.pagination.total}
                />
              </>
            ) : null}
          </Card>
        </>
      ) : null}
    </>
  )
}
