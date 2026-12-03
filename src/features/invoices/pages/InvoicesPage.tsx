import { type FormEvent, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
import {
  Alert,
  EmptyState,
  ErrorState,
} from '../../../components/ui/Feedback'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { PageHeader } from '../../../components/ui/PageHeader'
import { Pagination } from '../../../components/ui/Pagination'
import { Select } from '../../../components/ui/Select'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import { InvoiceDueDateForm } from '../components/InvoiceDueDateForm'
import { InvoiceForm } from '../components/InvoiceForm'
import { deleteInvoice, issueInvoices } from '../invoices-api'
import { useInvoices } from '../hooks/useInvoices'
import type { Invoice, InvoiceListQuery, InvoiceStatus } from '../types'

interface InvoiceRow extends Invoice {
  selected: boolean
  onSelect: () => void
  onEdit: () => void
  onDelete: () => void
}

function readStatus(value: string | null): InvoiceStatus | '' {
  return value === 'draft' ||
    value === 'unpaid' ||
    value === 'partially_paid' ||
    value === 'paid' ||
    value === 'overdue'
    ? value
    : ''
}

function readPositiveInteger(value: string | null, fallback: number): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

function statusVariant(status: string): 'neutral' | 'success' | 'warning' | 'danger' {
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

const invoiceColumns: TableColumn<InvoiceRow>[] = [
  {
    key: 'select',
    header: 'Select',
    render: (invoice) => (
      <input
        aria-label={`Select draft invoice ${invoice.invoice_number}`}
        checked={invoice.selected}
        disabled={invoice.status !== 'draft'}
        onChange={invoice.onSelect}
        type="checkbox"
      />
    ),
  },
  {
    key: 'invoice_number',
    header: 'Invoice',
    render: (invoice) => (
      <div>
        <Link
          className="font-medium text-primary hover:underline"
          to={`/invoices/${invoice.id}`}
        >
          {invoice.invoice_number}
        </Link>
        <p className="mt-1 text-xs text-muted">#{invoice.id}</p>
      </div>
    ),
  },
  {
    key: 'student',
    header: 'Student',
    render: (invoice) => (
      <div>
        <p className="font-medium text-ink">{invoice.student.name}</p>
        <p className="mt-1 text-xs text-muted">{invoice.student.email}</p>
      </div>
    ),
  },
  {
    key: 'fee_structure',
    header: 'Fee structure',
    render: (invoice) => (
      <div>
        <p className="font-medium text-ink">{invoice.fee_structure.name}</p>
        <p className="mt-1 text-xs text-muted">
          {invoice.class_group.name} · {invoice.academic_year} {invoice.term}
        </p>
      </div>
    ),
  },
  {
    key: 'total_amount',
    header: 'Amount',
    render: (invoice) => (
      <div className="whitespace-nowrap tabular-nums">
        <p className="font-medium text-ink">
          {invoice.total_amount} {invoice.currency}
        </p>
        <p className="mt-1 text-xs text-muted">
          Paid {invoice.amount_paid} {invoice.currency}
        </p>
      </div>
    ),
  },
  {
    key: 'outstanding_amount',
    header: 'Outstanding',
    render: (invoice) => (
      <span className="whitespace-nowrap font-medium text-ink tabular-nums">
        {invoice.outstanding_amount} {invoice.currency}
      </span>
    ),
  },
  {
    key: 'due_date',
    header: 'Due date',
    className: 'whitespace-nowrap text-muted',
    render: (invoice) => invoice.due_date,
  },
  {
    key: 'effective_status',
    header: 'Status',
    render: (invoice) => (
      <Badge variant={statusVariant(invoice.effective_status)}>
        {invoice.effective_status.replace('_', ' ')}
      </Badge>
    ),
  },
  {
    key: 'actions',
    header: 'Actions',
    className: 'whitespace-nowrap',
    render: (invoice) => (
      <div className="flex items-center gap-1">
        {invoice.status === 'draft' && (
          <>
            <Button
              size="sm"
              type="button"
              variant="ghost"
              onClick={invoice.onEdit}
            >
              Edit date
            </Button>
            <Button
              className="text-danger-600 hover:text-danger-700"
              size="sm"
              type="button"
              variant="ghost"
              onClick={invoice.onDelete}
            >
              Delete
            </Button>
          </>
        )}
        {invoice.is_overdue && (
          <Badge variant="danger">Overdue</Badge>
        )}
      </div>
    ),
  },
]

export function InvoicesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editInvoice, setEditInvoice] = useState<Invoice | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Invoice | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [showIssueConfirmation, setShowIssueConfirmation] = useState(false)
  const [issueError, setIssueError] = useState<string | null>(null)
  const [isIssuing, setIsIssuing] = useState(false)

  const status = readStatus(searchParams.get('status'))
  const page = readPositiveInteger(searchParams.get('page'), 1)
  const perPage = Math.min(
    readPositiveInteger(searchParams.get('per_page'), 10),
    100,
  )
  const query: InvoiceListQuery = {
    studentId: searchParams.get('student_id') ?? '',
    feeStructureId: searchParams.get('fee_structure_id') ?? '',
    classGroupId: searchParams.get('class_group_id') ?? '',
    academicYear: searchParams.get('academic_year') ?? '',
    term: searchParams.get('term') ?? '',
    currency: searchParams.get('currency') ?? '',
    status,
    page,
    perPage,
  }
  const { data, error, isLoading, retry } = useInvoices(query)
  const hasFilters = Boolean(
    query.studentId ||
      query.feeStructureId ||
      query.classGroupId ||
      query.academicYear ||
      query.term ||
      query.currency ||
      status,
  )

  function updateQuery(updates: Record<string, string>, resetPage = true): void {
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
    setSelectedIds([])
    setSearchParams(next)
  }

  function applyFilters(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    updateQuery({
      student_id: String(formData.get('student_id') ?? '').trim(),
      fee_structure_id: String(formData.get('fee_structure_id') ?? '').trim(),
      class_group_id: String(formData.get('class_group_id') ?? '').trim(),
      academic_year: String(formData.get('academic_year') ?? '').trim(),
      term: String(formData.get('term') ?? '').trim(),
      currency: String(formData.get('currency') ?? '').trim().toUpperCase(),
      status: String(formData.get('status') ?? ''),
    })
  }

  function handleSaved(message: string): void {
    setSuccessMessage(message)
    setIsCreateOpen(false)
    setEditInvoice(null)
    retry()
  }

  async function handleDelete(): Promise<void> {
    if (!deleteTarget || isDeleting) {
      return
    }

    setIsDeleting(true)
    setDeleteError(null)
    try {
      await deleteInvoice(deleteTarget.id)
      setSuccessMessage('Draft invoice deleted successfully.')
      setDeleteTarget(null)
      retry()
    } catch (failure) {
      setDeleteError(
        failure instanceof Error
          ? failure.message
          : 'The invoice could not be deleted. Please try again.',
      )
    } finally {
      setIsDeleting(false)
    }
  }

  async function handleBulkIssue(): Promise<void> {
    if (selectedIds.length === 0 || isIssuing) {
      return
    }

    setIsIssuing(true)
    setIssueError(null)
    try {
      const result = await issueInvoices(selectedIds)
      setSuccessMessage(`${result.issued_count} invoice(s) issued.`)
      setSelectedIds([])
      setShowIssueConfirmation(false)
      retry()
    } catch (failure) {
      setIssueError(
        failure instanceof Error
          ? failure.message
          : 'The selected invoices could not be issued. Please try again.',
      )
    } finally {
      setIsIssuing(false)
    }
  }

  const rows: InvoiceRow[] = (data?.invoices ?? []).map((invoice) => ({
    ...invoice,
    selected: selectedIds.includes(invoice.id),
    onSelect: () => {
      setSelectedIds((ids) =>
        ids.includes(invoice.id)
          ? ids.filter((id) => id !== invoice.id)
          : ids.length < 100
            ? [...ids, invoice.id]
            : ids,
      )
    },
    onEdit: () => {
      setSuccessMessage(null)
      setEditInvoice(invoice)
      setIsCreateOpen(false)
    },
    onDelete: () => {
      setSuccessMessage(null)
      setDeleteError(null)
      setDeleteTarget(invoice)
    },
  }))

  return (
    <>
      <PageHeader
        eyebrow="Financial management"
        title="Invoices"
        description="Review invoices, balances, and draft invoice actions."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {data && (
              <Badge dot={false} variant="neutral">
                {data.pagination.total} invoices
              </Badge>
            )}
            <Button
              type="button"
              onClick={() => {
                setSuccessMessage(null)
                setEditInvoice(null)
                setIsCreateOpen(true)
              }}
            >
              Create draft invoice
            </Button>
          </div>
        }
      />

      {successMessage && (
        <Alert className="mb-5" tone="success">
          {successMessage}
        </Alert>
      )}
      {deleteTarget && (
        <Alert className="mb-5" tone="warning">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">
                Delete draft {deleteTarget.invoice_number}?
              </p>
              <p className="mt-1 text-xs">
                Only draft invoices can be deleted.
              </p>
              {deleteError && <p className="mt-2 text-xs">{deleteError}</p>}
            </div>
            <div className="flex shrink-0 gap-2">
              <Button
                loading={isDeleting}
                size="sm"
                type="button"
                variant="danger"
                onClick={() => void handleDelete()}
              >
                Delete
              </Button>
              <Button
                disabled={isDeleting}
                size="sm"
                type="button"
                variant="secondary"
                onClick={() => setDeleteTarget(null)}
              >
                Keep invoice
              </Button>
            </div>
          </div>
        </Alert>
      )}
      {showIssueConfirmation && (
        <Alert className="mb-5" tone="warning">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">
                Issue {selectedIds.length} selected draft invoice(s)?
              </p>
              <p className="mt-1 text-xs">
                Issuing changes each draft to unpaid. This operation cannot be
                undone from the available API.
              </p>
              {issueError && <p className="mt-2 text-xs">{issueError}</p>}
            </div>
            <div className="flex shrink-0 gap-2">
              <Button
                loading={isIssuing}
                size="sm"
                type="button"
                onClick={() => void handleBulkIssue()}
              >
                Issue invoices
              </Button>
              <Button
                disabled={isIssuing}
                size="sm"
                type="button"
                variant="secondary"
                onClick={() => setShowIssueConfirmation(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        </Alert>
      )}
      {isCreateOpen && (
        <InvoiceForm
          onCancel={() => setIsCreateOpen(false)}
          onSaved={handleSaved}
        />
      )}
      {editInvoice && (
        <InvoiceDueDateForm
          invoice={editInvoice}
          onCancel={() => setEditInvoice(null)}
          onSaved={() => handleSaved('Draft invoice updated successfully.')}
        />
      )}

      <Card className="mb-5 p-4 sm:p-5">
        <form
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
          key={searchParams.toString()}
          onSubmit={applyFilters}
        >
          <FormField htmlFor="invoice-filter-student" label="Student ID">
            <Input
              defaultValue={query.studentId}
              id="invoice-filter-student"
              min="1"
              name="student_id"
              type="number"
            />
          </FormField>
          <FormField
            htmlFor="invoice-filter-fee-structure"
            label="Fee structure ID"
          >
            <Input
              defaultValue={query.feeStructureId}
              id="invoice-filter-fee-structure"
              min="1"
              name="fee_structure_id"
              type="number"
            />
          </FormField>
          <FormField htmlFor="invoice-filter-group" label="Class group ID">
            <Input
              defaultValue={query.classGroupId}
              id="invoice-filter-group"
              min="1"
              name="class_group_id"
              type="number"
            />
          </FormField>
          <FormField htmlFor="invoice-filter-year" label="Academic year">
            <Input
              defaultValue={query.academicYear}
              id="invoice-filter-year"
              maxLength={20}
              name="academic_year"
            />
          </FormField>
          <FormField htmlFor="invoice-filter-term" label="Term">
            <Input
              defaultValue={query.term}
              id="invoice-filter-term"
              maxLength={50}
              name="term"
            />
          </FormField>
          <FormField htmlFor="invoice-filter-currency" label="Currency">
            <Input
              autoComplete="off"
              defaultValue={query.currency}
              id="invoice-filter-currency"
              maxLength={3}
              name="currency"
            />
          </FormField>
          <FormField htmlFor="invoice-filter-status" label="Status">
            <Select
              defaultValue={status}
              id="invoice-filter-status"
              name="status"
            >
              <option value="">All statuses</option>
              <option value="draft">Draft</option>
              <option value="unpaid">Unpaid</option>
              <option value="partially_paid">Partially paid</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
            </Select>
          </FormField>
          <FormField htmlFor="invoice-per-page" label="Per page">
            <Select
              id="invoice-per-page"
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
                    student_id: '',
                    fee_structure_id: '',
                    class_group_id: '',
                    academic_year: '',
                    term: '',
                    currency: '',
                    status: '',
                  })
                }
              >
                Clear filters
              </Button>
            )}
            <Button
              disabled={selectedIds.length === 0}
              type="button"
              variant="secondary"
              onClick={() => {
                setIssueError(null)
                setShowIssueConfirmation(true)
              }}
            >
              Issue selected ({selectedIds.length})
            </Button>
          </div>
        </form>
      </Card>

      <Card className="overflow-hidden">
        {isLoading ? (
          <TableSkeleton columns={9} rows={5} />
        ) : error ? (
          <div className="p-5">
            <ErrorState
              title="Invoices could not be loaded"
              description={error}
              onRetry={retry}
            />
          </div>
        ) : data?.invoices.length === 0 ? (
          <EmptyState
            title="No invoices found"
            description={
              hasFilters
                ? 'Try changing or clearing the filters.'
                : 'No invoices are available yet.'
            }
            action={
              hasFilters ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    updateQuery({
                      student_id: '',
                      fee_structure_id: '',
                      class_group_id: '',
                      academic_year: '',
                      term: '',
                      currency: '',
                      status: '',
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
              caption="Invoices"
              columns={invoiceColumns}
              getRowKey={(invoice) => invoice.id}
              rows={rows}
            />
            <Pagination
              currentPage={data.pagination.current_page}
              label="Invoice pagination"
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
