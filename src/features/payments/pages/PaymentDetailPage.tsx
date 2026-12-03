import { Link, useParams } from 'react-router'
import { Card } from '../../../components/ui/Card'
import { ErrorState } from '../../../components/ui/Feedback'
import { PageHeader } from '../../../components/ui/PageHeader'
import { usePayment } from '../hooks/usePayment'

function formatDateTime(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date)
}

export function PaymentDetailPage() {
  const { id: routeId } = useParams()
  const parsedId = Number(routeId)
  const id =
    Number.isInteger(parsedId) && parsedId > 0 ? parsedId : null
  const { data, error, isLoading, retry } = usePayment(id)

  if (id === null) {
    return (
      <ErrorState
        title="Payment not found"
        description="The payment ID is invalid."
      />
    )
  }

  return (
    <>
      <PageHeader
        eyebrow="Financial management"
        title={data ? `Payment #${data.id}` : 'Payment details'}
        description="Review the recorded payment details."
        actions={
          <Link
            className="inline-flex min-h-10 items-center justify-center rounded-control border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas"
            to="/payments"
          >
            Back to payments
          </Link>
        }
      />
      {isLoading ? (
        <Card className="p-5">
          <p className="text-sm text-muted" role="status">
            Loading payment…
          </p>
        </Card>
      ) : error ? (
        <Card className="p-5">
          <ErrorState
            title="Payment could not be loaded"
            description={error}
            onRetry={retry}
          />
        </Card>
      ) : data ? (
        <Card className="grid gap-5 p-5 sm:grid-cols-2 xl:grid-cols-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Invoice
            </p>
            <Link
              className="mt-1 block font-medium text-primary hover:underline"
              to={`/invoices/${data.invoice.id}`}
            >
              {data.invoice.invoice_number}
            </Link>
            <p className="mt-1 text-xs text-muted">
              Student #{data.invoice.student_id}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Amount
            </p>
            <p className="mt-1 font-medium text-ink tabular-nums">
              {data.amount} {data.currency}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Method
            </p>
            <p className="mt-1 font-medium text-ink">{data.method}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Paid at
            </p>
            <p className="mt-1 font-medium text-ink">
              {formatDateTime(data.paid_at)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Reference
            </p>
            <p className="mt-1 font-medium text-ink">{data.reference ?? '—'}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Received by
            </p>
            <p className="mt-1 font-medium text-ink">{data.received_by.name}</p>
          </div>
          <div className="sm:col-span-2 xl:col-span-3">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Note
            </p>
            <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-muted">
              {data.note || '—'}
            </p>
          </div>
        </Card>
      ) : null}
    </>
  )
}
