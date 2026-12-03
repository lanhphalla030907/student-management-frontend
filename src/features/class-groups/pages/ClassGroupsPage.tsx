import { useState } from 'react'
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
import { PageHeader } from '../../../components/ui/PageHeader'
import { Pagination } from '../../../components/ui/Pagination'
import { Select } from '../../../components/ui/Select'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import { useAuth } from '../../auth/useAuth'
import { ClassGroupForm } from '../components/ClassGroupForm'
import { deleteClassGroup } from '../class-groups-api'
import { useClassGroups } from '../hooks/useClassGroups'
import type {
  ClassGroup,
  ClassGroupListQuery,
} from '../types'

function readPositiveInteger(value: string | null, fallback: number): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

function formatDate(value: string | null): string {
  if (!value) {
    return '—'
  }

  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date)
}

const classGroupColumns: TableColumn<ClassGroup>[] = [
  {
    key: 'name',
    header: 'Class group',
    render: (classGroup) => (
      <div>
        <Link
          className="font-medium text-primary hover:underline"
          to={`/class-groups/${classGroup.id}`}
        >
          {classGroup.name}
        </Link>
        <p className="mt-1 text-xs text-muted">Group #{classGroup.id}</p>
      </div>
    ),
  },
  {
    key: 'code',
    header: 'Code',
    render: (classGroup) => (
      <span className="font-medium text-muted">{classGroup.code}</span>
    ),
  },
  {
    key: 'capacity',
    header: 'Capacity',
    render: (classGroup) => (
      <span className="whitespace-nowrap text-muted tabular-nums">
        {classGroup.capacity}
      </span>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    render: (classGroup) => (
      <Badge
        className="capitalize"
        variant={
          classGroup.status === 'active'
            ? 'success'
            : classGroup.status === 'inactive'
              ? 'neutral'
              : 'info'
        }
      >
        {classGroup.status}
      </Badge>
    ),
  },
  {
    key: 'created_at',
    header: 'Created',
    className: 'whitespace-nowrap text-muted',
    render: (classGroup) => formatDate(classGroup.created_at),
  },
  {
    key: 'updated_at',
    header: 'Last updated',
    className: 'whitespace-nowrap text-muted',
    render: (classGroup) => formatDate(classGroup.updated_at),
  },
]

export function ClassGroupsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { user } = useAuth()
  const canManage = user?.role === 'admin'
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [formClassGroup, setFormClassGroup] = useState<ClassGroup | null>(null)
  const [formKey, setFormKey] = useState(0)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ClassGroup | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const page = readPositiveInteger(searchParams.get('page'), 1)
  const perPage = readPositiveInteger(searchParams.get('per_page'), 10)
  const query: ClassGroupListQuery = { page, perPage }
  const { data, error, isLoading, retry } = useClassGroups(query)
  const pagination = data?.pagination
  const columns: TableColumn<ClassGroup>[] = canManage
    ? [
        ...classGroupColumns,
        {
          key: 'actions',
          header: 'Actions',
          className: 'whitespace-nowrap',
          render: (classGroup) => (
            <div className="flex items-center gap-1">
              <Button
                size="sm"
                type="button"
                variant="ghost"
                onClick={() => openEditForm(classGroup)}
              >
                Edit
              </Button>
              <Button
                className="text-danger-600 hover:text-danger-700"
                size="sm"
                type="button"
                variant="ghost"
                onClick={() => {
                  setSuccessMessage(null)
                  setDeleteError(null)
                  setDeleteTarget(classGroup)
                }}
              >
                Delete
              </Button>
            </div>
          ),
        },
      ]
    : classGroupColumns

  function updateQuery(updates: Record<string, string>): void {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(updates)) {
      if (value) {
        next.set(key, value)
      } else {
        next.delete(key)
      }
    }
    if (!Object.hasOwn(updates, 'page')) {
      next.delete('page')
    }
    setSearchParams(next)
  }

  function openCreateForm(): void {
    setSuccessMessage(null)
    setDeleteTarget(null)
    setDeleteError(null)
    setFormClassGroup(null)
    setFormKey((key) => key + 1)
    setIsFormOpen(true)
  }

  function openEditForm(classGroup: ClassGroup): void {
    setSuccessMessage(null)
    setDeleteTarget(null)
    setDeleteError(null)
    setFormClassGroup(classGroup)
    setFormKey((key) => key + 1)
    setIsFormOpen(true)
  }

  function closeForm(): void {
    setIsFormOpen(false)
    setFormClassGroup(null)
    setFormKey((key) => key + 1)
  }

  function handleSaved(message: string): void {
    setSuccessMessage(message)
    closeForm()
    retry()
  }

  async function handleDelete(): Promise<void> {
    if (!deleteTarget || isDeleting) {
      return
    }

    setIsDeleting(true)
    setDeleteError(null)

    try {
      await deleteClassGroup(deleteTarget.id)
      setSuccessMessage('Class group deleted successfully.')
      setDeleteTarget(null)
      retry()
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : 'The class group could not be deleted. Please try again.',
      )
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Academics"
        title="Class groups"
        description="Review class group capacity, status, and record details."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {data && (
              <Badge dot={false} variant="neutral">
                {data.pagination.total} class groups
              </Badge>
            )}
            {canManage && (
              <Button
                disabled={isDeleting}
                type="button"
                onClick={openCreateForm}
              >
                Create class group
              </Button>
            )}
          </div>
        }
      />

      {successMessage && (
        <Alert className="mb-6" tone="success">
          {successMessage}
        </Alert>
      )}

      {deleteTarget && (
        <Alert className="mb-6" tone="warning">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">Delete {deleteTarget.name}?</p>
              <p className="mt-1 text-xs">
                Class groups with attendance history cannot be deleted.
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
                {isDeleting ? 'Deleting…' : 'Delete'}
              </Button>
              <Button
                disabled={isDeleting}
                size="sm"
                type="button"
                variant="secondary"
                onClick={() => {
                  setDeleteTarget(null)
                  setDeleteError(null)
                }}
              >
                Keep class group
              </Button>
            </div>
          </div>
        </Alert>
      )}

      {canManage && isFormOpen && (
        <ClassGroupForm
          key={formKey}
          classGroup={formClassGroup}
          onCancel={closeForm}
          onSaved={handleSaved}
        />
      )}

      <div className="mb-4 flex justify-end">
        <div className="w-full sm:w-36">
          <FormField label="Per page" htmlFor="class-groups-per-page">
            <Select
              id="class-groups-per-page"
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
        </div>
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <TableSkeleton columns={canManage ? 7 : 6} rows={5} />
        ) : error ? (
          <div className="p-5">
            <ErrorState
              title="Class groups could not be loaded"
              description={error}
              onRetry={retry}
            />
          </div>
        ) : data?.data.length === 0 ? (
          <EmptyState
            title="No class groups found"
            description="There are no class groups to display yet."
          />
        ) : data ? (
          <>
            <DataTable
              caption="Classes and groups"
              columns={columns}
              rows={data.data}
              getRowKey={(classGroup) => classGroup.id}
            />
            {pagination && (
              <Pagination
                currentPage={pagination.current_page}
                label="Class group pagination"
                lastPage={pagination.last_page}
                onPageChange={(nextPage) =>
                  updateQuery({ page: String(nextPage) })
                }
                perPage={pagination.per_page}
                total={pagination.total}
              />
            )}
          </>
        ) : null}
      </Card>
    </>
  )
}
