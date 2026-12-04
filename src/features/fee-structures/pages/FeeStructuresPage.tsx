import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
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
import { CloseIcon } from '../../../components/ui/icons'
import { FeeStructureForm } from '../components/FeeStructureForm'
import {
  deleteFeeStructure,
  generateInvoicesForFeeStructure,
} from '../fee-structures-api'
import { useFeeStructures } from '../hooks/useFeeStructures'
import type {
  FeeStructure,
  FeeStructureListQuery,
  FeeStructureStatus,
} from '../types'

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
   ICONS
   ========================================================= */

const IconEdit = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
  </svg>
)

const IconGenerate = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 0v-4m0 4h-2m2 0h2" />
  </svg>
)

const IconDelete = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
)

/* =========================================================
   MODAL COMPONENT (For Delete/Generate Confirmations)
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

function readStatus(value: string | null): FeeStructureStatus | '' {
  return value === 'active' || value === 'inactive' ? value : ''
}

function readPositiveInteger(value: string | null, fallback: number): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

/* =========================================================
   MAIN PAGE COMPONENT
   ========================================================= */

export function FeeStructuresPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const classGroupId = searchParams.get('class_group_id') ?? ''
  const academicYear = searchParams.get('academic_year') ?? ''
  const term = searchParams.get('term') ?? ''
  const status = readStatus(searchParams.get('status'))
  const page = readPositiveInteger(searchParams.get('page'), 1)
  const perPage = Math.min(
    readPositiveInteger(searchParams.get('per_page'), 10),
    100,
  )
  
  const query: FeeStructureListQuery = {
    classGroupId,
    academicYear,
    term,
    status,
    page,
    perPage,
  }
  
  const { data, error, isLoading, retry } = useFeeStructures(query)
  
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [formFeeStructure, setFormFeeStructure] = useState<FeeStructure | null>(null)
  const [formKey, setFormKey] = useState(0)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  
  // Modals state
  const [deleteTarget, setDeleteTarget] = useState<FeeStructure | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [generateTarget, setGenerateTarget] = useState<FeeStructure | null>(null)
  const [generateError, setGenerateError] = useState<string | null>(null)
  const [isMutating, setIsMutating] = useState(false)
  
  const hasFilters = Boolean(classGroupId || academicYear || term || status)

  function updateQuery(updates: Record<string, string>, resetPage = true): void {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(updates)) {
      if (value) next.set(key, value)
      else next.delete(key)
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
      class_group_id: String(formData.get('class_group_id') ?? '').trim(),
      academic_year: String(formData.get('academic_year') ?? '').trim(),
      term: String(formData.get('term') ?? '').trim(),
      status: String(formData.get('status') ?? ''),
    })
  }

  function openCreateForm(): void {
    setSuccessMessage(null)
    setDeleteTarget(null)
    setGenerateTarget(null)
    setFormFeeStructure(null)
    setFormKey((key) => key + 1)
    setIsFormOpen(true)
  }

  function openEditForm(feeStructure: FeeStructure): void {
    setSuccessMessage(null)
    setDeleteTarget(null)
    setGenerateTarget(null)
    setFormFeeStructure(feeStructure)
    setFormKey((key) => key + 1)
    setIsFormOpen(true)
  }

  function closeForm(): void {
    setIsFormOpen(false)
    setFormFeeStructure(null)
    setFormKey((key) => key + 1)
  }

  function handleSaved(message: string): void {
    setSuccessMessage(message)
    closeForm()
    retry()
  }

  async function handleDelete(): Promise<void> {
    if (!deleteTarget || isMutating) return
    setIsMutating(true)
    setDeleteError(null)
    try {
      await deleteFeeStructure(deleteTarget.id)
      setSuccessMessage('Fee structure deleted successfully.')
      setDeleteTarget(null)
      retry()
    } catch (deleteFailure) {
      setDeleteError(
        deleteFailure instanceof Error
          ? deleteFailure.message
          : 'The fee structure could not be deleted. Please try again.',
      )
    } finally {
      setIsMutating(false)
    }
  }

  async function handleGenerateInvoices(): Promise<void> {
    if (!generateTarget || isMutating) return
    setIsMutating(true)
    setGenerateError(null)
    try {
      const result = await generateInvoicesForFeeStructure(generateTarget.id)
      setSuccessMessage(
        `${result.created_count} draft invoices generated; ${result.skipped_count} eligible students skipped.`,
      )
      setGenerateTarget(null)
    } catch (generationFailure) {
      setGenerateError(
        generationFailure instanceof Error
          ? generationFailure.message
          : 'Invoices could not be generated. Please try again.',
      )
    } finally {
      setIsMutating(false)
    }
  }

  /* ---------- Table Columns ---------- */
  
  const columns: TableColumn<FeeStructure>[] = [
    {
      key: 'name',
      header: 'Fee structure',
      render: (row) => (
        <div>
          <Link
            className="font-medium text-primary hover:underline"
            to={`/fee-structures/${row.id}`}
          >
            {row.name}
          </Link>
          <p className="mt-1 text-xs text-muted">#{row.id}</p>
        </div>
      ),
    },
    {
      key: 'class_group',
      header: 'Class group',
      render: (row) => (
        <div>
          <p className="font-medium text-ink">{row.class_group.name}</p>
          <p className="mt-1 text-xs text-muted">{row.class_group.code}</p>
        </div>
      ),
    },
    {
      key: 'period',
      header: 'Academic period',
      render: (row) => (
        <span className="whitespace-nowrap text-muted">
          {row.academic_year} · {row.term}
        </span>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (row) => (
        <span className="whitespace-nowrap font-medium text-ink tabular-nums">
          {row.amount} {row.currency}
        </span>
      ),
    },
    {
      key: 'due_date',
      header: 'Due date',
      className: 'whitespace-nowrap text-muted',
      render: (row) => row.due_date,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'active' ? 'success' : 'neutral'}>
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'w-16 text-right',
      render: (row) => {
        const menuItems: ActionMenuItem[] = [
          {
            label: 'Edit',
            icon: <IconEdit />,
            onClick: () => openEditForm(row),
          },
          {
            label: 'Generate invoices',
            icon: <IconGenerate />,
            onClick: () => {
              setSuccessMessage(null)
              setDeleteTarget(null)
              setGenerateError(null)
              setGenerateTarget(row)
            },
          },
          {
            label: 'Delete',
            icon: <IconDelete />,
            danger: true,
            onClick: () => {
              setSuccessMessage(null)
              setGenerateTarget(null)
              setDeleteError(null)
              setDeleteTarget(row)
            },
          },
        ]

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
        title="Fee structures"
        description="Manage class group fees and generate invoices for eligible students."
        actions={
          <div className="flex items-center gap-3">
            {data && (
              <Badge dot={false} variant="neutral">
                {data.pagination.total} fee structures
              </Badge>
            )}
            <Button disabled={isMutating} type="button" onClick={openCreateForm}>
              Create fee structure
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

      {isFormOpen && (
        <FeeStructureForm
          key={formKey}
          feeStructure={formFeeStructure}
          onCancel={closeForm}
          onSaved={handleSaved}
        />
      )}

      <Card className="mb-5 p-4 sm:p-5">
        <form
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5"
          key={searchParams.toString()}
          onSubmit={applyFilters}
        >
          <FormField htmlFor="fee-filter-class-group" label="Class group ID">
            <Input
              defaultValue={classGroupId}
              id="fee-filter-class-group"
              min="1"
              name="class_group_id"
              type="number"
            />
          </FormField>
          <FormField htmlFor="fee-filter-year" label="Academic year">
            <Input
              defaultValue={academicYear}
              id="fee-filter-year"
              maxLength={20}
              name="academic_year"
            />
          </FormField>
          <FormField htmlFor="fee-filter-term" label="Term">
            <Input
              defaultValue={term}
              id="fee-filter-term"
              maxLength={50}
              name="term"
            />
          </FormField>
          <FormField htmlFor="fee-filter-status" label="Status">
            <Select defaultValue={status} id="fee-filter-status" name="status">
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </FormField>
          <FormField htmlFor="fee-per-page" label="Per page">
            <Select
              id="fee-per-page"
              value={String(perPage)}
              onChange={(event) => updateQuery({ per_page: event.currentTarget.value })}
            >
              {[10, 25, 50, 100].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </Select>
          </FormField>
          <div className="flex flex-wrap gap-2 sm:col-span-2 xl:col-span-5">
            <Button type="submit" variant="secondary">
              Apply filters
            </Button>
            {hasFilters && (
              <Button
                type="button"
                variant="ghost"
                onClick={() =>
                  updateQuery({
                    class_group_id: '',
                    academic_year: '',
                    term: '',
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
        {isLoading ? (
          <TableSkeleton columns={7} rows={5} />
        ) : error ? (
          <div className="p-5">
            <ErrorState
              title="Fee structures could not be loaded"
              description={error}
              onRetry={retry}
            />
          </div>
        ) : data?.fee_structures.length === 0 ? (
          <EmptyState
            title="No fee structures found"
            description={
              hasFilters
                ? 'Try changing or clearing the filters.'
                : 'There are no fee structures to display yet.'
            }
            action={
              hasFilters ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    updateQuery({
                      class_group_id: '',
                      academic_year: '',
                      term: '',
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
              caption="Fee structures"
              columns={columns}
              getRowKey={(row) => row.id}
              rows={data.fee_structures}
            />
            <div className="border-t border-line">
              <Pagination
                currentPage={data.pagination.current_page}
                label="Fee structure pagination"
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
        title="Delete fee structure"
        footer={
          <>
            <Button
              disabled={isMutating}
              type="button"
              variant="secondary"
              onClick={() => {
                setDeleteTarget(null)
                setDeleteError(null)
              }}
            >
              Cancel
            </Button>
            <Button
              loading={isMutating}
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
            Are you sure you want to delete{' '}
            <span className="font-semibold text-ink">
              {deleteTarget?.name}
            </span>{' '}
            for{' '}
            <span className="font-semibold text-ink">
              {deleteTarget?.class_group.name}
            </span>
            ? This action cannot be undone. A fee structure referenced by any invoice cannot be deleted.
          </p>
          {deleteError && <Alert tone="error">{deleteError}</Alert>}
        </div>
      </Modal>

      <Modal
        open={generateTarget !== null}
        onClose={() => {
          setGenerateTarget(null)
          setGenerateError(null)
        }}
        title="Generate invoices"
        footer={
          <>
            <Button
              disabled={isMutating}
              type="button"
              variant="secondary"
              onClick={() => {
                setGenerateTarget(null)
                setGenerateError(null)
              }}
            >
              Cancel
            </Button>
            <Button
              loading={isMutating}
              type="button"
              onClick={() => void handleGenerateInvoices()}
            >
              Generate
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm leading-6 text-muted">
            Generate invoices from{' '}
            <span className="font-semibold text-ink">
              {generateTarget?.name}
            </span>
            ?
          </p>
          <p className="text-sm leading-6 text-muted">
            The backend selects eligible students from active enrollments matching this class group and academic period. Existing invoices are skipped.
          </p>
          {generateError && <Alert tone="error">{generateError}</Alert>}
        </div>
      </Modal>
    </>
  )
}