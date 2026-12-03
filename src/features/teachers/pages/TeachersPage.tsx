import { type FormEvent, useState } from 'react'
import { useSearchParams } from 'react-router'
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
import { Select } from '../../../components/ui/Select'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import { useAuth } from '../../auth/useAuth'
import { TeacherForm } from '../components/TeacherForm'
import { deleteTeacher } from '../teachers-api'
import { useTeachers } from '../hooks/useTeachers'
import type {
  Teacher,
  TeacherListQuery,
  TeacherStatus,
} from '../types'

function readTeacherStatus(value: string | null): TeacherStatus | '' {
  return value === 'active' ||
    value === 'on_leave' ||
    value === 'terminated'
    ? value
    : ''
}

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

const teacherColumns: TableColumn<Teacher>[] = [
  {
    key: 'name',
    header: 'Teacher',
    render: (teacher) => (
      <div>
        <p className="font-semibold text-ink">
          {teacher.first_name} {teacher.last_name}
        </p>
        <p className="mt-1 text-xs text-muted">Teacher #{teacher.id}</p>
      </div>
    ),
  },
  {
    key: 'employee_id',
    header: 'Employee ID',
    render: (teacher) => (
      <span className="font-medium text-muted">{teacher.employee_id}</span>
    ),
  },
  {
    key: 'contact',
    header: 'Contact',
    render: (teacher) => (
      <div>
        <p className="text-muted">{teacher.email}</p>
        <p className="mt-1 text-xs text-muted">{teacher.phone ?? '—'}</p>
      </div>
    ),
  },
  {
    key: 'profile',
    header: 'Profile',
    render: (teacher) => (
      <div className="max-w-56 whitespace-normal">
        <p className="text-muted">{teacher.gender ?? '—'}</p>
        <p className="mt-1 text-xs text-muted">
          Born: {formatDate(teacher.date_of_birth)}
        </p>
        {teacher.address && (
          <p className="mt-1 text-xs text-muted">{teacher.address}</p>
        )}
      </div>
    ),
  },
  {
    key: 'employment',
    header: 'Employment',
    render: (teacher) => (
      <div>
        <Badge
          variant={
            teacher.status === 'active'
              ? 'success'
              : teacher.status === 'on_leave'
                ? 'warning'
                : 'neutral'
          }
        >
          {teacher.status.replace('_', ' ')}
        </Badge>
        <p className="mt-2 whitespace-nowrap text-xs text-muted">
          Hired {formatDate(teacher.hire_date)}
        </p>
      </div>
    ),
  },
  {
    key: 'user',
    header: 'Linked user',
    render: (teacher) =>
      teacher.user ? (
        <div>
          <p className="font-medium text-ink">{teacher.user.name}</p>
          <p className="mt-1 text-xs text-muted">{teacher.user.email}</p>
          <p className="mt-1 text-xs text-muted">User #{teacher.user.id}</p>
        </div>
      ) : (
        <span className="text-muted">Not linked</span>
      ),
  },
]

export function TeachersPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { user } = useAuth()
  const canManage = user?.role === 'admin'
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [formTeacher, setFormTeacher] = useState<Teacher | null>(null)
  const [formKey, setFormKey] = useState(0)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Teacher | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const search = searchParams.get('search') ?? ''
  const status = readTeacherStatus(searchParams.get('status'))
  const page = readPositiveInteger(searchParams.get('page'), 1)
  const perPage = Math.min(
    readPositiveInteger(searchParams.get('per_page'), 10),
    100,
  )
  const query: TeacherListQuery = { search, status, page, perPage }
  const { data, error, isLoading, retry } = useTeachers(query)
  const pagination = data?.pagination
  const firstItem =
    pagination && pagination.total > 0
      ? (pagination.current_page - 1) * pagination.per_page + 1
      : 0
  const lastItem = pagination
    ? Math.min(
        pagination.current_page * pagination.per_page,
        pagination.total,
      )
    : 0
  const columns: TableColumn<Teacher>[] = canManage
    ? [
        ...teacherColumns,
        {
          key: 'actions',
          header: 'Actions',
          className: 'whitespace-nowrap',
          render: (teacher) => (
            <div className="flex items-center gap-1">
              <Button
                size="sm"
                type="button"
                variant="ghost"
                onClick={() => openEditForm(teacher)}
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
                  setDeleteTarget(teacher)
                }}
              >
                Delete
              </Button>
            </div>
          ),
        },
      ]
    : teacherColumns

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
    setSuccessMessage(null)
    setDeleteTarget(null)
    setDeleteError(null)
    setFormTeacher(null)
    setFormKey((key) => key + 1)
    setIsFormOpen(true)
  }

  function openEditForm(teacher: Teacher): void {
    setSuccessMessage(null)
    setDeleteTarget(null)
    setDeleteError(null)
    setFormTeacher(teacher)
    setFormKey((key) => key + 1)
    setIsFormOpen(true)
  }

  function closeForm(): void {
    setIsFormOpen(false)
    setFormTeacher(null)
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
      await deleteTeacher(deleteTarget.id)
      if (formTeacher?.id === deleteTarget.id) {
        closeForm()
      }
      setSuccessMessage('Teacher deleted successfully.')
      setDeleteTarget(null)
      retry()
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : 'The teacher could not be deleted. Please try again.',
      )
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Directory"
        title="Teachers"
        description="Search and review teacher records and linked user accounts."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {pagination && (
              <Badge variant="neutral">{pagination.total} teachers found</Badge>
            )}
            {canManage && (
              <Button
                disabled={isDeleting}
                type="button"
                onClick={openCreateForm}
              >
                Create Teacher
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
              <p className="font-semibold">
                Delete {deleteTarget.first_name} {deleteTarget.last_name}?
              </p>
              <p className="mt-1 text-xs">
                This removes the teacher profile and cannot be undone.
              </p>
              {deleteError && <p className="mt-2 text-xs">{deleteError}</p>}
            </div>
            <div className="flex shrink-0 gap-2">
              <Button
                loading={isDeleting}
                size="sm"
                type="button"
                variant="danger"
                onClick={handleDelete}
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
                Keep teacher
              </Button>
            </div>
          </div>
        </Alert>
      )}

      {canManage && isFormOpen && (
        <TeacherForm
          key={formKey}
          teacher={formTeacher}
          onCancel={closeForm}
          onSaved={handleSaved}
        />
      )}

      <Card className="mb-6 p-4 sm:p-5">
        <form
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          key={search}
          onSubmit={handleSearch}
        >
          <div className="sm:col-span-2">
            <FormField label="Search" htmlFor="teacher-search">
              <Input
                autoComplete="off"
                defaultValue={search}
                id="teacher-search"
                name="search"
                placeholder="Name, email, or employee ID"
                type="search"
              />
            </FormField>
          </div>
          <FormField label="Status" htmlFor="teacher-status">
            <Select
              id="teacher-status"
              value={status}
              onChange={(event) =>
                updateQuery({ status: event.currentTarget.value })
              }
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="on_leave">On leave</option>
              <option value="terminated">Terminated</option>
            </Select>
          </FormField>
          <FormField label="Per page" htmlFor="teacher-per-page">
            <Select
              id="teacher-per-page"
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
          <div className="sm:col-span-2 xl:col-span-4">
            <Button className="w-full sm:w-auto" type="submit" variant="secondary">
              Search teachers
            </Button>
          </div>
        </form>
      </Card>

      {status && (
        <div className="mb-4 flex items-center gap-2">
          <span className="text-sm text-muted">Current status filter:</span>
          <Badge
            variant={
              status === 'active'
                ? 'success'
                : status === 'on_leave'
                  ? 'warning'
                  : 'neutral'
            }
          >
            {status.replace('_', ' ')}
          </Badge>
        </div>
      )}

      <Card className="overflow-hidden">
        {isLoading ? (
          <TableSkeleton columns={canManage ? 7 : 6} rows={5} />
        ) : error ? (
          <div className="p-5">
            <ErrorState
              title="Teachers could not be loaded"
              description={error}
              onRetry={retry}
            />
          </div>
        ) : data?.teachers.length === 0 ? (
          <EmptyState
            title="No teachers found"
            description={
              search || status
                ? 'Try changing or clearing the search and filters.'
                : 'There are no teacher records to display yet.'
            }
            action={
              search || status ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => updateQuery({ search: '', status: '' })}
                >
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        ) : data ? (
          <>
            <DataTable
              caption="Teachers"
              columns={columns}
              rows={data.teachers}
              getRowKey={(teacher) => teacher.id}
            />
            {pagination && (
              <div className="flex flex-col gap-3 border-t border-line/50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <p className="text-sm text-muted">
                  Showing {firstItem}–{lastItem} of {pagination.total}
                </p>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <Button
                    disabled={pagination.current_page <= 1}
                    size="sm"
                    type="button"
                    variant="secondary"
                    onClick={() =>
                      updateQuery(
                        { page: String(pagination.current_page - 1) },
                        false,
                      )
                    }
                  >
                    Previous
                  </Button>
                  <span
                    aria-live="polite"
                    className="whitespace-nowrap text-sm text-muted"
                  >
                    Page {pagination.current_page} of {pagination.last_page}
                  </span>
                  <Button
                    disabled={
                      pagination.current_page >= pagination.last_page
                    }
                    size="sm"
                    type="button"
                    variant="secondary"
                    onClick={() =>
                      updateQuery(
                        { page: String(pagination.current_page + 1) },
                        false,
                      )
                    }
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        ) : null}
      </Card>
    </>
  )
}
