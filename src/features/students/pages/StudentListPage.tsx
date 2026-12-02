import { type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
import { EmptyState, ErrorState } from '../../../components/ui/Feedback'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { PageHeader } from '../../../components/ui/PageHeader'
import { Select } from '../../../components/ui/Select'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import { useStudents } from '../hooks/useStudents'
import type {
  SortOrder,
  Student,
  StudentListQuery,
  StudentSortBy,
  StudentStatus,
} from '../types'

function readStudentStatus(value: string | null): StudentStatus | '' {
  return value === 'active' || value === 'inactive' ? value : ''
}

function readSortBy(value: string | null): StudentSortBy {
  return value === 'name' || value === 'email' || value === 'created_at'
    ? value
    : 'created_at'
}

function readSortOrder(value: string | null): SortOrder {
  return value === 'asc' ? 'asc' : 'desc'
}

function readPositiveInteger(value: string | null, fallback: number): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

function studentInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase()
}

const studentColumns: TableColumn<Student>[] = [
  {
    key: 'student',
    header: 'Student',
    render: (student) => (
      <div className="flex min-w-48 items-center gap-3">
        {student.photo_url ? (
          <img
            alt=""
            className="size-10 shrink-0 rounded-full object-cover"
            loading="lazy"
            src={student.photo_url}
          />
        ) : (
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-bold text-brand-700"
          >
            {studentInitials(student.name)}
          </span>
        )}
        <span className="min-w-0">
          <span className="block truncate font-semibold text-ink">
            {student.name}
          </span>
          <span className="mt-1 block text-xs text-muted">
            Student #{student.id}
          </span>
        </span>
      </div>
    ),
  },
  {
    key: 'email',
    header: 'Email',
    render: (student) => (
      <span className="text-muted">{student.email}</span>
    ),
  },
  {
    key: 'created_by',
    header: 'Created by',
    render: (student) => (
      <span>
        <span className="block font-medium text-ink">
          {student.created_by.name ?? 'Unknown'}
        </span>
        {student.created_by.id !== null && (
          <span className="mt-1 block text-xs text-muted">
            User #{student.created_by.id}
          </span>
        )}
      </span>
    ),
  },
]

export function StudentListPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const search = searchParams.get('search') ?? ''
  const status = readStudentStatus(searchParams.get('status'))
  const sortBy = readSortBy(searchParams.get('sort_by'))
  const sortOrder = readSortOrder(searchParams.get('sort_order'))
  const page = readPositiveInteger(searchParams.get('page'), 1)
  const perPage = Math.min(
    readPositiveInteger(searchParams.get('per_page'), 10),
    100,
  )
  const query: StudentListQuery = {
    search,
    status,
    sortBy,
    sortOrder,
    page,
    perPage,
  }
  const { data, error, isLoading, retry } = useStudents(query)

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
    updateQuery({
      search: String(formData.get('search') ?? '').trim(),
    })
  }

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

  return (
    <>
      <PageHeader
        eyebrow="Directory"
        title="Students"
        description="Search and review student records."
        actions={
          data ? (
            <Badge variant="neutral">
              {data.students_count} students total
            </Badge>
          ) : undefined
        }
      />

      <Card className="mb-6 p-4 sm:p-5">
        <form
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-6"
          key={search}
          onSubmit={handleSearch}
        >
          <div className="sm:col-span-2 xl:col-span-2">
            <FormField label="Search" htmlFor="student-search">
              <Input
                autoComplete="off"
                defaultValue={search}
                id="student-search"
                name="search"
                placeholder="Name or email"
                type="search"
              />
            </FormField>
          </div>
          <FormField label="Status" htmlFor="student-status">
            <Select
              id="student-status"
              value={status}
              onChange={(event) =>
                updateQuery({ status: event.currentTarget.value })
              }
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </FormField>
          <FormField label="Sort by" htmlFor="student-sort">
            <Select
              id="student-sort"
              value={sortBy}
              onChange={(event) =>
                updateQuery({ sort_by: event.currentTarget.value })
              }
            >
              <option value="created_at">Date added</option>
              <option value="name">Name</option>
              <option value="email">Email</option>
            </Select>
          </FormField>
          <FormField label="Order" htmlFor="student-sort-order">
            <Select
              id="student-sort-order"
              value={sortOrder}
              onChange={(event) =>
                updateQuery({ sort_order: event.currentTarget.value })
              }
            >
              <option value="desc">Newest / Z–A</option>
              <option value="asc">Oldest / A–Z</option>
            </Select>
          </FormField>
          <FormField label="Per page" htmlFor="student-per-page">
            <Select
              id="student-per-page"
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
          <div className="sm:col-span-2 xl:col-span-6">
            <Button className="w-full sm:w-auto" type="submit" variant="secondary">
              Search students
            </Button>
          </div>
        </form>
      </Card>

      {status && (
        <div className="mb-4 flex items-center gap-2">
          <span className="text-sm text-muted">Current status filter:</span>
          <Badge variant={status === 'active' ? 'success' : 'neutral'}>
            {status === 'active' ? 'Active' : 'Inactive'}
          </Badge>
        </div>
      )}

      <Card className="overflow-hidden">
        {isLoading ? (
          <TableSkeleton columns={3} rows={5} />
        ) : error ? (
          <div className="p-5">
            <ErrorState
              title="Students could not be loaded"
              description={error}
              onRetry={retry}
            />
          </div>
        ) : data?.students.length === 0 ? (
          <EmptyState
            title="No students found"
            description={
              search || status
                ? 'Try changing or clearing the search and filters.'
                : 'There are no student records to display yet.'
            }
            action={
              search || status ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    updateQuery({ search: '', status: '' })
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
              caption="Students"
              columns={studentColumns}
              rows={data.students}
              getRowKey={(student) => student.id}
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
