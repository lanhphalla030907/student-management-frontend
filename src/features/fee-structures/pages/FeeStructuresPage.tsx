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

interface FeeStructureRow extends FeeStructure {
  onEdit: () => void
  onDelete: () => void
  onGenerate: () => void
}

function readStatus(value: string | null): FeeStructureStatus | '' {
  return value === 'active' || value === 'inactive' ? value : ''
}

function readPositiveInteger(value: string | null, fallback: number): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

const feeStructureColumns: TableColumn<FeeStructureRow>[] = [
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
    className: 'whitespace-nowrap',
    render: (row) => (
      <div className="flex flex-wrap items-center gap-1">
        <Button
          size="sm"
          type="button"
          variant="ghost"
          onClick={row.onEdit}
        >
          Edit
        </Button>
        <Button
          size="sm"
          type="button"
          variant="ghost"
          onClick={row.onGenerate}
        >
          Generate invoices
        </Button>
        <Button
          className="text-danger-600 hover:text-danger-700"
          size="sm"
          type="button"
          variant="ghost"
          onClick={row.onDelete}
        >
          Delete
        </Button>
      </div>
    ),
  },
]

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
  const [formFeeStructure, setFormFeeStructure] =
    useState<FeeStructure | null>(null)
  const [formKey, setFormKey] = useState(0)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<FeeStructure | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [generateTarget, setGenerateTarget] = useState<FeeStructure | null>(
    null,
  )
  const [generateError, setGenerateError] = useState<string | null>(null)
  const [isMutating, setIsMutating] = useState(false)
  const hasFilters = Boolean(classGroupId || academicYear || term || status)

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
    if (!deleteTarget || isMutating) {
      return
    }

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
    if (!generateTarget || isMutating) {
      return
    }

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

  const rows: FeeStructureRow[] = (data?.fee_structures ?? []).map(
    (feeStructure) => ({
      ...feeStructure,
      onEdit: () => openEditForm(feeStructure),
      onDelete: () => {
        setSuccessMessage(null)
        setGenerateTarget(null)
        setDeleteError(null)
        setDeleteTarget(feeStructure)
      },
      onGenerate: () => {
        setSuccessMessage(null)
        setDeleteTarget(null)
        setGenerateError(null)
        setGenerateTarget(feeStructure)
      },
    }),
  )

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
            <Button
              disabled={isMutating}
              type="button"
              onClick={openCreateForm}
            >
              Create fee structure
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
                Delete {deleteTarget.name} for {deleteTarget.class_group.name}?
              </p>
              <p className="mt-1 text-xs">
                A fee structure referenced by any invoice cannot be deleted.
              </p>
              {deleteError && <p className="mt-2 text-xs">{deleteError}</p>}
            </div>
            <div className="flex shrink-0 gap-2">
              <Button
                loading={isMutating}
                size="sm"
                type="button"
                variant="danger"
                onClick={() => void handleDelete()}
              >
                Delete
              </Button>
              <Button
                disabled={isMutating}
                size="sm"
                type="button"
                variant="secondary"
                onClick={() => setDeleteTarget(null)}
              >
                Keep fee structure
              </Button>
            </div>
          </div>
        </Alert>
      )}

      {generateTarget && (
        <Alert className="mb-5" tone="warning">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">
                Generate invoices from {generateTarget.name}?
              </p>
              <p className="mt-1 text-xs">
                The backend selects eligible students from active enrollments
                matching this class group and academic period. Existing invoices
                are skipped.
              </p>
              {generateError && <p className="mt-2 text-xs">{generateError}</p>}
            </div>
            <div className="flex shrink-0 gap-2">
              <Button
                loading={isMutating}
                size="sm"
                type="button"
                onClick={() => void handleGenerateInvoices()}
              >
                Generate invoices
              </Button>
              <Button
                disabled={isMutating}
                size="sm"
                type="button"
                variant="secondary"
                onClick={() => setGenerateTarget(null)}
              >
                Cancel
              </Button>
            </div>
          </div>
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
          <FormField
            htmlFor="fee-filter-class-group"
            label="Class group ID"
          >
            <Input
              defaultValue={classGroupId}
              id="fee-filter-class-group"
              min="1"
              name="class_group_id"
              type="number"
            />
          </FormField>
          <FormField
            htmlFor="fee-filter-year"
            label="Academic year"
          >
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
            <Select
              defaultValue={status}
              id="fee-filter-status"
              name="status"
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </FormField>
          <FormField htmlFor="fee-per-page" label="Per page">
            <Select
              id="fee-per-page"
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

      <Card className="overflow-hidden">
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
              columns={feeStructureColumns}
              getRowKey={(row) => row.id}
              rows={rows}
            />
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
          </>
        ) : null}
      </Card>
    </>
  )
}
