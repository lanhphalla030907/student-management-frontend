import { type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
import {
  EmptyState,
  ErrorState,
} from '../../../components/ui/Feedback'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { PageHeader } from '../../../components/ui/PageHeader'
import { Pagination } from '../../../components/ui/Pagination'
import { Select } from '../../../components/ui/Select'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import { usePayments } from '../hooks/usePayments'
import type { Payment, PaymentListQuery } from '../types'

function readPositiveInteger(value: string | null, fallback: number): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

function formatDateTime(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date)
}

const paymentColumns: TableColumn<Payment>[] = [
  {
    key: 'id',
    header: 'Payment',
    render: (payment) => (
      <div>
        <Link
          className="font-medium text-primary hover:underline"
          to={`/payments/${payment.id}`}
        >
          Payment #{payment.id}
        </Link>
        <p className="mt-1 text-xs text-muted">
          Received by {payment.received_by.name}
        </p>
      </div>
    ),
  },
  {
    key: 'invoice',
    header: 'Invoice',
    render: (payment) => (
      <div>
        <Link
          className="font-medium text-primary hover:underline"
          to={`/invoices/${payment.invoice.id}`}
        >
          {payment.invoice.invoice_number}
        </Link>
        <p className="mt-1 text-xs text-muted">
          Student #{payment.invoice.student_id}
        </p>
      </div>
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
    render: (payment) => (
      <div>
        <Badge dot={false} variant="info">
          {payment.method}
        </Badge>
        {payment.reference && (
          <p className="mt-1 text-xs text-muted">
            Ref: {payment.reference}
          </p>
        )}
      </div>
    ),
  },
  {
    key: 'paid_at',
    header: 'Paid at',
    className: 'whitespace-nowrap text-muted',
    render: (payment) => formatDateTime(payment.paid_at),
  },
]

export function PaymentsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = readPositiveInteger(searchParams.get('page'), 1)
  const perPage = Math.min(
    readPositiveInteger(searchParams.get('per_page'), 10),
    100,
  )
  const query: PaymentListQuery = {
    invoiceId: searchParams.get('invoice_id') ?? '',
    studentId: searchParams.get('student_id') ?? '',
    currency: searchParams.get('currency') ?? '',
    method: searchParams.get('method') ?? '',
    dateFrom: searchParams.get('date_from') ?? '',
    dateTo: searchParams.get('date_to') ?? '',
    page,
    perPage,
  }
  const { data, error, isLoading, retry } = usePayments(query)
  const hasFilters = Boolean(
    query.invoiceId ||
      query.studentId ||
      query.currency ||
      query.method ||
      query.dateFrom ||
      query.dateTo,
  )

  function updateQuery(
    updates: Record<string, string>,
    resetPage = true,
  ): void {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(updates)) {
      if (value) {
        next.set(key, value)
      } else {
        next.delete(key)
      }
    }
    if (resetPage && !Object.hasOwn(updates, 'page')) {
      next.delete('page')
    }
    setSearchParams(next)
  }

  function applyFilters(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    updateQuery({
      invoice_id: String(formData.get('invoice_id') ?? '').trim(),
      student_id: String(formData.get('student_id') ?? '').trim(),
      currency: String(formData.get('currency') ?? '').trim().toUpperCase(),
      method: String(formData.get('method') ?? '').trim(),
      date_from: String(formData.get('date_from') ?? ''),
      date_to: String(formData.get('date_to') ?? ''),
    })
  }

  return (
    <>
      <PageHeader
        eyebrow="Financial management"
        title="Payments"
        description="Review recorded payments and open their associated invoices."
        actions={
          data ? (
            <Badge dot={false} variant="neutral">
              {data.pagination.total} payments
            </Badge>
          ) : undefined
        }
      />

      <Card className="mb-5 p-4 sm:p-5">
        <form
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
          key={searchParams.toString()}
          onSubmit={applyFilters}
        >
          <FormField htmlFor="payment-filter-invoice" label="Invoice ID">
            <Input
              defaultValue={query.invoiceId}
              id="payment-filter-invoice"
              min="1"
              name="invoice_id"
              type="number"
            />
          </FormField>
          <FormField htmlFor="payment-filter-student" label="Student ID">
            <Input
              defaultValue={query.studentId}
              id="payment-filter-student"
              min="1"
              name="student_id"
              type="number"
            />
          </FormField>
          <FormField htmlFor="payment-filter-currency" label="Currency">
            <Input
              autoComplete="off"
              defaultValue={query.currency}
              id="payment-filter-currency"
              maxLength={3}
              name="currency"
            />
          </FormField>
          <FormField htmlFor="payment-filter-method" label="Method">
            <Input
              autoComplete="off"
              defaultValue={query.method}
              id="payment-filter-method"
              maxLength={50}
              name="method"
            />
          </FormField>
          <FormField htmlFor="payment-filter-date-from" label="Paid from">
            <Input
              defaultValue={query.dateFrom}
              id="payment-filter-date-from"
              name="date_from"
              type="date"
            />
          </FormField>
          <FormField htmlFor="payment-filter-date-to" label="Paid to">
            <Input
              defaultValue={query.dateTo}
              id="payment-filter-date-to"
              name="date_to"
              type="date"
            />
          </FormField>
          <FormField htmlFor="payment-per-page" label="Per page">
            <Select
              id="payment-per-page"
              value={String(perPage)}
              onChange={(event) =>
                updateQuery({ per_page: event.currentTarget.value })
              }
            >
              {[10, 25, 50, 100].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </Select>
          </FormField>
          <div className="flex flex-wrap gap-2 sm:col-span-2 xl:col-span-4">
            <Button type="submit" variant="secondary">
              Apply filters
            </Button>
            {hasFilters && (
              <Button
                type="button"
                variant="ghost"
                onClick={() =>
                  updateQuery({
                    invoice_id: '',
                    student_id: '',
                    currency: '',
                    method: '',
                    date_from: '',
                    date_to: '',
                  })
                }
              >
                Clear filters
              </Button>
            )}
          </div>
        </form>
      </Card>

      <Card className="overflow-hidden">
        {isLoading ? (
          <TableSkeleton columns={5} rows={5} />
        ) : error ? (
          <div className="p-5">
            <ErrorState
              title="Payments could not be loaded"
              description={error}
              onRetry={retry}
            />
          </div>
        ) : data?.payments.length === 0 ? (
          <EmptyState
            title="No payments found"
            description={
              hasFilters
                ? 'Try changing or clearing the filters.'
                : 'Payments recorded against invoices will appear here.'
            }
            action={
              hasFilters ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    updateQuery({
                      invoice_id: '',
                      student_id: '',
                      currency: '',
                      method: '',
                      date_from: '',
                      date_to: '',
                    })
                  }
                >
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        ) : data ? (
          <>
            <DataTable
              caption="Payments"
              columns={paymentColumns}
              getRowKey={(payment) => payment.id}
              rows={data.payments}
            />
            <Pagination
              currentPage={data.pagination.current_page}
              label="Payment pagination"
              lastPage={data.pagination.last_page}
              onPageChange={(nextPage) =>
                updateQuery({ page: String(nextPage) }, false)
              }
              perPage={data.pagination.per_page}
              total={data.pagination.total}
            />
          </>
        ) : null}
      </Card>
    </>
  )
}
