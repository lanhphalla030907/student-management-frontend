import { type FormEvent, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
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
import { useAuth } from '../../auth/useAuth'
import { DeleteParentDialog } from '../components/DeleteParentDialog'
import { ParentAccountFormModal } from '../components/ParentAccountFormModal'
import { useParentSearch } from '../hooks/useParentSearch'
import {
  getPageAfterDeletingLastItem,
  getParentAccountErrorCopy,
} from '../parent-management-utils'
import { getParentInitials } from '../parent-utils'
import type {
  ParentFeedbackMessage,
  ParentListLocationState,
  ParentRecord,
  ParentSearchQuery,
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

const parentBaseColumns: TableColumn<ParentRecord>[] = [
  {
    key: 'parent',
    header: 'Parent',
    render: (parent) => (
      <div className="flex min-w-52 items-center gap-3">
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary"
        >
          {getParentInitials(parent.full_name)}
        </span>
        <span className="min-w-0">
          <Link
            className="block truncate font-semibold text-primary hover:underline"
            to={`/parents/${parent.id}`}
          >
            {parent.full_name}
          </Link>
          <span className="mt-1 block truncate text-xs text-muted">
            {parent.email}
          </span>
        </span>
      </div>
    ),
  },
  {
    key: 'contact',
    header: 'Contact',
    render: (parent) => (
      <div className="max-w-56 whitespace-normal">
        <p className="text-muted">{parent.phone ?? 'No phone number'}</p>
        {parent.occupation && (
          <p className="mt-1 text-xs text-muted">{parent.occupation}</p>
        )}
      </div>
    ),
  },
  {
    key: 'address',
    header: 'Address',
    render: (parent) => (
      <p className="max-w-64 whitespace-normal text-muted">
        {parent.address ?? '—'}
      </p>
    ),
  },
  {
    key: 'account',
    header: 'Account',
    render: (parent) => (
      <div>
        <p className="text-muted">Parent #{parent.id}</p>
        <p className="mt-1 text-xs text-muted">
          Added {formatDate(parent.created_at)}
        </p>
      </div>
    ),
  },
]

export function ParentsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const { user } = useAuth()
  const canManage = user?.role === 'admin'
  const locationState = location.state as ParentListLocationState | null
  const [feedback, setFeedback] = useState<ParentFeedbackMessage | null>(
    () => locationState?.parentFlash ?? null,
  )
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [formParent, setFormParent] = useState<ParentRecord | null>(null)
  const [formKey, setFormKey] = useState(0)
  const [deleteTarget, setDeleteTarget] = useState<ParentRecord | null>(null)
  const search = searchParams.get('search') ?? ''
  const page = readPositiveInteger(searchParams.get('page'), 1)
  const perPage = Math.min(
    readPositiveInteger(searchParams.get('per_page'), 10),
    100,
  )
  const query: ParentSearchQuery = { search, page, perPage }
  const {
    parents,
    pagination,
    errorKind,
    errorMessage,
    isLoading,
    retry,
  } = useParentSearch(query)
  const errorCopy = errorKind ? getParentAccountErrorCopy(errorKind) : null
  const hasFilters = Boolean(search)
  const columns: TableColumn<ParentRecord>[] = canManage
    ? [
        ...parentBaseColumns,
        {
          key: 'actions',
          header: 'Actions',
          className: 'whitespace-nowrap',
          render: (parent) => (
            <div className="flex items-center gap-1">
              <Link
                className="inline-flex min-h-8 items-center rounded-control px-3 text-xs font-medium text-muted transition-colors hover:bg-canvas hover:text-ink"
                to={`/parents/${parent.id}`}
              >
                View
              </Link>
              <Button
                size="sm"
                type="button"
                variant="ghost"
                onClick={() => openEditForm(parent)}
              >
                Edit
              </Button>
              <Button
                className="text-danger-600 hover:text-danger-700"
                size="sm"
                type="button"
                variant="ghost"
                onClick={() => {
                  setFeedback(null)
                  setDeleteTarget(parent)
                }}
              >
                Delete
              </Button>
            </div>
          ),
        },
      ]
    : parentBaseColumns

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

  function handleSearch(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    updateQuery({ search: String(formData.get('search') ?? '').trim() })
  }

  function openCreateForm(): void {
    setFeedback(null)
    setDeleteTarget(null)
    setFormParent(null)
    setFormKey((key) => key + 1)
    setIsFormOpen(true)
  }

  function openEditForm(parent: ParentRecord): void {
    setFeedback(null)
    setDeleteTarget(null)
    setFormParent(parent)
    setFormKey((key) => key + 1)
    setIsFormOpen(true)
  }

  function closeForm(): void {
    setIsFormOpen(false)
    setFormParent(null)
    setFormKey((key) => key + 1)
  }

  function refreshAfterDelete(): void {
    const nextPage = pagination
      ? getPageAfterDeletingLastItem(
          pagination.current_page,
          parents?.length ?? 0,
        )
      : page

    if (nextPage !== page) {
      updateQuery({ page: String(nextPage) }, false)
      return
    }

    retry()
  }

  function handleSaved(message: string): void {
    setFeedback({ tone: 'success', message })
    closeForm()
    retry()
  }

  function handleDeleted(message: string): void {
    if (formParent?.id === deleteTarget?.id) {
      closeForm()
    }
    setDeleteTarget(null)
    setFeedback({ tone: 'success', message })
    refreshAfterDelete()
  }

  function handleMissing(message: string): void {
    if (formParent?.id === deleteTarget?.id) {
      closeForm()
    }
    setDeleteTarget(null)
    setFeedback({ tone: 'warning', message })
    refreshAfterDelete()
  }

  return (
    <>
      <PageHeader
        eyebrow="People"
        title="Parents"
        description="Search, create, and manage parent accounts and their contact details."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {pagination && (
              <Badge dot={false} variant="neutral">
                {pagination.total} parent
                {pagination.total === 1 ? '' : 's'} found
              </Badge>
            )}
            {canManage && (
              <Button type="button" onClick={openCreateForm}>
                Create Parent
              </Button>
            )}
          </div>
        }
      />

      {feedback && (
        <Alert className="mb-6" tone={feedback.tone}>
          {feedback.message}
        </Alert>
      )}

      <Card className="mb-6 p-4 sm:p-5">
        <form
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          key={search}
          onSubmit={handleSearch}
        >
          <div className="sm:col-span-2">
            <FormField label="Search" htmlFor="parent-search">
              <Input
                autoComplete="off"
                defaultValue={search}
                id="parent-search"
                name="search"
                placeholder="Name, email, or phone"
                type="search"
              />
            </FormField>
          </div>
          <FormField label="Per page" htmlFor="parent-per-page">
            <Select
              id="parent-per-page"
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
          <div className="flex flex-col gap-2 border-t border-line pt-3 sm:col-span-2 sm:flex-row xl:col-span-4">
            <Button className="w-full sm:w-auto" type="submit">
              Search parents
            </Button>
            {hasFilters && (
              <Button
                className="w-full sm:w-auto"
                type="button"
                variant="secondary"
                onClick={() => updateQuery({ search: '' })}
              >
                Clear filters
              </Button>
            )}
          </div>
        </form>
      </Card>

      <Card className="overflow-hidden">
        {isLoading ? (
          <TableSkeleton columns={canManage ? 5 : 4} rows={5} />
        ) : errorKind && errorCopy ? (
          <div className="p-5">
            <ErrorState
              title={errorCopy.title}
              description={errorMessage ?? errorCopy.description}
              onRetry={retry}
            />
          </div>
        ) : parents && parents.length === 0 ? (
          <EmptyState
            title="No parents found"
            description={
              hasFilters
                ? 'Try changing or clearing the search.'
                : 'There are no parent accounts to display yet.'
            }
            action={
              hasFilters ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => updateQuery({ search: '' })}
                >
                  Clear filters
                </Button>
              ) : canManage ? (
                <Button type="button" onClick={openCreateForm}>
                  Create parent
                </Button>
              ) : undefined
            }
          />
        ) : parents ? (
          <>
            <DataTable
              caption="Parents"
              columns={columns}
              rows={parents}
              getRowKey={(parent) => parent.id}
            />
            {pagination && (
              <Pagination
                currentPage={pagination.current_page}
                label="Parent pagination"
                lastPage={pagination.last_page}
                onPageChange={(nextPage) =>
                  updateQuery({ page: String(nextPage) }, false)
                }
                perPage={pagination.per_page}
                total={pagination.total}
              />
            )}
          </>
        ) : null}
      </Card>

      {canManage && isFormOpen && (
        <ParentAccountFormModal
          key={formKey}
          parent={formParent}
          onCancel={closeForm}
          onSaved={handleSaved}
        />
      )}

      {canManage && deleteTarget && (
        <DeleteParentDialog
          parent={deleteTarget}
          onCancel={() => setDeleteTarget(null)}
          onDeleted={handleDeleted}
          onMissing={handleMissing}
        />
      )}
    </>
  )
}
