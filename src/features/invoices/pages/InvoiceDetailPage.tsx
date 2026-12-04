import { useEffect, useRef, useState, type ReactNode } from 'react'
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
import { CloseIcon } from '../../../components/ui/icons'
import { PaymentForm } from '../../payments/components/PaymentForm'
import { useInvoicePayments } from '../../payments/hooks/useInvoicePayments'
import type { Payment } from '../../payments/types'
import { issueInvoice } from '../invoices-api'
import { useInvoice } from '../hooks/useInvoice'
import { generateInvoicePDF } from './invoice-pdf' // 👈 IMPORT THE PDF FUNCTION

/* =========================================================
   MODAL COMPONENT
   ========================================================= */

function Modal({ 
  open, 
  title, 
  onClose, 
  children, 
  footer 
}: { 
  open: boolean; 
  title: string; 
  onClose: () => void; 
  children: ReactNode; 
  footer: ReactNode; 
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    else if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="m-auto w-full max-w-md rounded-xl border border-line bg-surface p-0 shadow-2xl backdrop:bg-ink/40 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 className="text-base font-bold text-ink">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="rounded-full p-1.5 text-muted hover:bg-canvas hover:text-ink"
        >
          <CloseIcon className="size-4" />
        </button>
      </div>
      <div className="p-5">{children}</div>
      <div className="flex justify-end gap-3 border-t border-line bg-canvas/30 px-5 py-3">
        {footer}
      </div>
    </dialog>
  )
}

/* =========================================================
   HELPERS
   ========================================================= */

function statusVariant(
  status: string,
): 'neutral' | 'success' | 'warning' | 'danger' {
  if (status === 'paid') return 'success'
  if (status === 'overdue') return 'danger'
  if (status === 'partially_paid') return 'warning'
  return 'neutral'
}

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
    render: (payment) => <span className="text-muted capitalize">{payment.method}</span>,
  },
  {
    key: 'paid_at',
    header: 'Paid at',
    className: 'whitespace-nowrap text-muted',
    render: (payment) => payment.paid_at,
  },
]

/* =========================================================
   MAIN PAGE COMPONENT
   ========================================================= */

export function InvoiceDetailPage() {
  const { id: routeId } = useParams()
  const parsedId = Number(routeId)
  const id = Number.isInteger(parsedId) && parsedId > 0 ? parsedId : null
  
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
    if (!data || isIssuing) return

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
            {data && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => generateInvoicePDF(data, paymentHistory.data?.payments)}
              >
                Download PDF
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
        <Alert className="mb-5 flex items-center justify-between gap-3" tone="success">
          <span>{successMessage}</span>
          <button
            aria-label="Dismiss notification"
            className="shrink-0 rounded-control p-1 text-success-700 transition-colors hover:bg-success-100"
            type="button"
            onClick={() => setSuccessMessage(null)}
          >
            <CloseIcon className="size-4" />
          </button>
        </Alert>
      )}
      
      {paymentSuccess && (
        <Alert className="mb-5 flex items-center justify-between gap-3" tone="success">
          <span>{paymentSuccess}</span>
          <button
            aria-label="Dismiss notification"
            className="shrink-0 rounded-control p-1 text-success-700 transition-colors hover:bg-success-100"
            type="button"
            onClick={() => setPaymentSuccess(null)}
          >
            <CloseIcon className="size-4" />
          </button>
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
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-canvas/50 p-3 sm:px-5">
            <div className="flex items-center gap-3">
              <Badge variant={statusVariant(data.effective_status)}>
                {data.effective_status.replace('_', ' ')}
              </Badge>
              {data.is_overdue && data.effective_status !== 'overdue' && (
                <Badge variant="danger">Overdue</Badge>
              )}
            </div>
            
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
              {data.status !== 'draft' && data.outstanding_amount !== '0.00' && (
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
            </div>
          </div>

          <Card className="mb-5 p-5">
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted">Student</p>
                  <Link
                    className="mt-1 block font-medium text-primary hover:underline"
                    to={`/students/${data.student.id}`}
                  >
                    {data.student.name}
                  </Link>
                  <p className="mt-1 text-sm text-muted">{data.student.email}</p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted">Fee structure</p>
                  <Link
                    className="mt-1 block font-medium text-primary hover:underline"
                    to={`/fee-structures/${data.fee_structure.id}`}
                  >
                    {data.fee_structure.name}
                  </Link>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted">Class group & Period</p>
                  <p className="mt-1 font-medium text-ink">
                    {data.class_group.name} ({data.class_group.code})
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {data.academic_year} · {data.term}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted">Due Date</p>
                    <p className="mt-1 font-medium text-ink">{data.due_date}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted">Issued</p>
                    <p className="mt-1 font-medium text-ink">
                      {data.issued_at ?? 'Not issued'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-lg bg-canvas/50 p-4 border border-line/50">
                <h3 className="mb-4 text-sm font-semibold text-ink">Financial Summary</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">Total Invoiced</span>
                    <span className="font-medium text-ink tabular-nums">
                      {data.total_amount} {data.currency}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">Total Paid</span>
                    <span className="font-medium text-success-600 tabular-nums">
                      {data.amount_paid} {data.currency}
                    </span>
                  </div>
                  <div className="my-2 border-t border-line" />
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-ink">Outstanding</span>
                    <span className="text-base font-bold text-ink tabular-nums">
                      {data.outstanding_amount} {data.currency}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="border-b border-line px-4 py-4 sm:px-5">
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
                <div className="border-t border-line">
                  <Pagination
                    currentPage={paymentHistory.data.pagination.current_page}
                    label="Invoice payment pagination"
                    lastPage={paymentHistory.data.pagination.last_page}
                    onPageChange={setPaymentPage}
                    perPage={paymentHistory.data.pagination.per_page}
                    total={paymentHistory.data.pagination.total}
                  />
                </div>
              </>
            ) : null}
          </Card>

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

          <Modal
            open={confirmIssue}
            onClose={() => {
              setConfirmIssue(false)
              setIssueError(null)
            }}
            title="Issue invoice"
            footer={
              <>
                <Button
                  disabled={isIssuing}
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setConfirmIssue(false)
                    setIssueError(null)
                  }}
                >
                  Cancel
                </Button>
                <Button
                  loading={isIssuing}
                  type="button"
                  onClick={() => void handleIssue()}
                >
                  Issue invoice
                </Button>
              </>
            }
          >
            <div className="space-y-4">
              <p className="text-sm leading-6 text-muted">
                Are you sure you want to issue invoice{' '}
                <span className="font-semibold text-ink">
                  {data.invoice_number}
                </span>
                ?
              </p>
              <p className="text-sm leading-6 text-muted">
                Only draft invoices can be issued. This will change the invoice status to unpaid and make it active.
              </p>
              {issueError && <Alert tone="error">{issueError}</Alert>}
            </div>
          </Modal>
        </>
      ) : null}
    </>
  )
}