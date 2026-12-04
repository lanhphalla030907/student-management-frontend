import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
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
import { CloseIcon } from '../../../components/ui/icons'
import { InvoiceDueDateForm } from '../components/InvoiceDueDateForm'
import { InvoiceForm } from '../components/InvoiceForm'
import { deleteInvoice, issueInvoices } from '../invoices-api'
import { useInvoices } from '../hooks/useInvoices'
import type { Invoice, InvoiceListQuery, InvoiceStatus } from '../types'

/* =========================================================
   ACTION MENU COMPONENT
   ========================================================= */

interface ActionMenuItem {
  label: string
  icon?: ReactNode
  onClick: () => void
  danger?: boolean
}

function ActionMenu({ items }: { items: ActionMenuItem[] }) {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const [coords, setCoords] = useState({ top: 0, left: 0 })

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        menuRef.current && 
        !menuRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }

    if (open) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const toggleMenu = () => {
    if (!open && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect()
      setCoords({
        top: rect.bottom + 4,
        left: rect.right - 192, // 192px = w-48
      })
    }
    setOpen((prev) => !prev)
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggleMenu}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open actions"
        className="flex size-8 items-center justify-center rounded-md text-muted transition-colors hover:bg-canvas hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary"
      >
        <svg viewBox="0 0 20 20" fill="currentColor" className="size-5">
          <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
        </svg>
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          style={{ top: coords.top, left: coords.left }}
          className="fixed z-[100] w-48 rounded-lg border border-line bg-surface py-1 shadow-lg animate-in fade-in zoom-in-95 duration-100"
        >
          {items.map((item, index) => (
            <button
              key={index}
              role="menuitem"
              type="button"
              onClick={() => {
                setOpen(false)
                item.onClick()
              }}
              className={[
                'flex w-full items-center gap-2.5 px-3 py-2 text-sm font-medium transition-colors',
                item.danger
                  ? 'text-danger-600 hover:bg-danger-50'
                  : 'text-ink hover:bg-canvas',
              ].join(' ')}
            >
              {item.icon && (
                <span
                  aria-hidden="true"
                  className={item.danger ? 'text-danger-600' : 'text-muted'}
                >
                  {item.icon}
                </span>
              )}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </>
  )
}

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
   ICONS
   ========================================================= */

const IconView = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
)

const IconEdit = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
  </svg>
)

const IconDelete = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
)

/* =========================================================
   HELPERS
   ========================================================= */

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
  if (status === 'paid') return 'success'
  if (status === 'overdue') return 'danger'
  if (status === 'partially_paid') return 'warning'
  return 'neutral'
}

/* =========================================================
   MAIN PAGE COMPONENT
   ========================================================= */

export function InvoicesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  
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
      if (value) next.set(key, value)
      else next.delete(key)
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
    if (!deleteTarget || isDeleting) return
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
    if (selectedIds.length === 0 || isIssuing) return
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

  const toggleSelection = (id: number, invoiceStatus: string) => {
    if (invoiceStatus !== 'draft') return
    setSelectedIds((ids) =>
      ids.includes(id)
        ? ids.filter((i) => i !== id)
        : ids.length < 100
          ? [...ids, id]
          : ids,
    )
  }

  /* ---------- Table Columns ---------- */

  const columns: TableColumn<Invoice>[] = [
    {
      key: 'select',
      header: '',
      className: 'w-10',
      render: (invoice) => (
        <div className="flex items-center justify-center">
          <input
            type="checkbox"
            aria-label={`Select draft invoice ${invoice.invoice_number}`}
            checked={selectedIds.includes(invoice.id)}
            disabled={invoice.status !== 'draft'}
            onChange={() => toggleSelection(invoice.id, invoice.status)}
            className="size-4 rounded border-line text-primary focus:ring-primary"
          />
        </div>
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
        <div className="flex items-center gap-1.5">
          <Badge variant={statusVariant(invoice.effective_status)}>
            {invoice.effective_status.replace('_', ' ')}
          </Badge>
          {invoice.is_overdue && invoice.effective_status !== 'overdue' && (
            <Badge variant="danger">Overdue</Badge>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'w-16 text-right',
      render: (invoice) => {
        // Menu items always have at least a "View details" option
        const menuItems: ActionMenuItem[] = [
          {
            label: 'View details',
            icon: <IconView />,
            onClick: () => navigate(`/invoices/${invoice.id}`),
          },
        ]

        // If it's a draft, add Edit and Delete options
        if (invoice.status === 'draft') {
          menuItems.push(
            {
              label: 'Edit due date',
              icon: <IconEdit />,
              onClick: () => {
                setSuccessMessage(null)
                setEditInvoice(invoice)
                setIsCreateOpen(false)
              },
            },
            {
              label: 'Delete',
              icon: <IconDelete />,
              danger: true,
              onClick: () => {
                setSuccessMessage(null)
                setDeleteError(null)
                setDeleteTarget(invoice)
              },
            }
          )
        }

        return (
          <div className="flex justify-end">
            <ActionMenu items={menuItems} />
          </div>
        )
      },
    },
  ]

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
          {/* Filters form content goes here... keeping it identical to your previous code */}
          <FormField htmlFor="invoice-filter-student" label="Student ID">
            <Input defaultValue={query.studentId} id="invoice-filter-student" min="1" name="student_id" type="number" />
          </FormField>
          <FormField htmlFor="invoice-filter-fee-structure" label="Fee structure ID">
            <Input defaultValue={query.feeStructureId} id="invoice-filter-fee-structure" min="1" name="fee_structure_id" type="number" />
          </FormField>
          <FormField htmlFor="invoice-filter-group" label="Class group ID">
            <Input defaultValue={query.classGroupId} id="invoice-filter-group" min="1" name="class_group_id" type="number" />
          </FormField>
          <FormField htmlFor="invoice-filter-year" label="Academic year">
            <Input defaultValue={query.academicYear} id="invoice-filter-year" maxLength={20} name="academic_year" />
          </FormField>
          <FormField htmlFor="invoice-filter-term" label="Term">
            <Input defaultValue={query.term} id="invoice-filter-term" maxLength={50} name="term" />
          </FormField>
          <FormField htmlFor="invoice-filter-currency" label="Currency">
            <Input autoComplete="off" defaultValue={query.currency} id="invoice-filter-currency" maxLength={3} name="currency" />
          </FormField>
          <FormField htmlFor="invoice-filter-status" label="Status">
            <Select defaultValue={status} id="invoice-filter-status" name="status">
              <option value="">All statuses</option>
              <option value="draft">Draft</option>
              <option value="unpaid">Unpaid</option>
              <option value="partially_paid">Partially paid</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
            </Select>
          </FormField>
          <FormField htmlFor="invoice-per-page" label="Per page">
            <Select id="invoice-per-page" value={String(perPage)} onChange={(event) => updateQuery({ per_page: event.currentTarget.value })}>
              {[10, 25, 50, 100].map((size) => (
                <option key={size} value={size}>{size}</option>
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
          </div>
        </form>
      </Card>

      <Card>
        {/* Floating Bulk Actions Bar */}
        {selectedIds.length > 0 && (
          <div className="flex items-center justify-between border-b border-line bg-primary-soft/40 px-4 py-3 sm:px-5">
            <p className="text-sm font-medium text-primary">
              {selectedIds.length} invoice(s) selected
            </p>
            <div className="flex items-center gap-3">
              <Button
                size="sm"
                type="button"
                variant="ghost"
                onClick={() => setSelectedIds([])}
              >
                Clear selection
              </Button>
              <Button
                size="sm"
                type="button"
                onClick={() => {
                  setIssueError(null)
                  setShowIssueConfirmation(true)
                }}
              >
                Issue selected ({selectedIds.length})
              </Button>
            </div>
          </div>
        )}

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
              columns={columns}
              getRowKey={(invoice) => invoice.id}
              rows={data.invoices}
              onRowClick={(invoice) => toggleSelection(invoice.id, invoice.status)}
              rowClassName={(invoice) => 
                invoice.status === 'draft' ? 'cursor-pointer hover:bg-canvas/60' : ''
              }
            />
            <div className="border-t border-line">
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
            </div>
          </>
        ) : null}
      </Card>

      {/* =========================================================
          MODALS
          ========================================================= */}

      <Modal
        open={deleteTarget !== null}
        onClose={() => {
          setDeleteTarget(null)
          setDeleteError(null)
        }}
        title="Delete draft invoice"
        footer={
          <>
            <Button
              disabled={isDeleting}
              type="button"
              variant="secondary"
              onClick={() => {
                setDeleteTarget(null)
                setDeleteError(null)
              }}
            >
              Keep invoice
            </Button>
            <Button
              loading={isDeleting}
              type="button"
              variant="danger"
              onClick={() => void handleDelete()}
            >
              Delete
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm leading-6 text-muted">
            Are you sure you want to delete draft invoice{' '}
            <span className="font-semibold text-ink">
              {deleteTarget?.invoice_number}
            </span>
            ? Only draft invoices can be deleted, and this action cannot be undone.
          </p>
          {deleteError && <Alert tone="error">{deleteError}</Alert>}
        </div>
      </Modal>

      <Modal
        open={showIssueConfirmation}
        onClose={() => {
          setShowIssueConfirmation(false)
          setIssueError(null)
        }}
        title="Issue invoices"
        footer={
          <>
            <Button
              disabled={isIssuing}
              type="button"
              variant="secondary"
              onClick={() => {
                setShowIssueConfirmation(false)
                setIssueError(null)
              }}
            >
              Cancel
            </Button>
            <Button
              loading={isIssuing}
              type="button"
              onClick={() => void handleBulkIssue()}
            >
              Issue {selectedIds.length} invoice(s)
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm leading-6 text-muted">
            Are you sure you want to issue <span className="font-semibold text-ink">{selectedIds.length}</span> selected draft invoice(s)?
          </p>
          <p className="text-sm leading-6 text-muted">
            Issuing changes each draft status to <strong className="text-ink">unpaid</strong>. This operation cannot be undone from the available API.
          </p>
          {issueError && <Alert tone="error">{issueError}</Alert>}
        </div>
      </Modal>
    </>
  )
}