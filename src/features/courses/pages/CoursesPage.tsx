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
import { useCourses } from '../hooks/useCourses'
import type { Course, CourseListQuery, CourseStatus } from '../types'

function readCourseStatus(value: string | null): CourseStatus | '' {
  return value === 'active' || value === 'inactive' ? value : ''
}

function readPositiveInteger(value: string | null, fallback: number): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

const courseColumns: TableColumn<Course>[] = [
  {
    key: 'title',
    header: 'Course',
    render: (course) => (
      <div>
        <p className="font-semibold text-ink">{course.title}</p>
        <p className="mt-1 text-xs text-muted">Course #{course.id}</p>
      </div>
    ),
  },
  {
    key: 'code',
    header: 'Code',
    render: (course) => (
      <span className="font-medium text-muted">{course.code}</span>
    ),
  },
  {
    key: 'description',
    header: 'Description',
    render: (course) => (
      <span className="block max-w-md whitespace-normal text-muted">
        {course.description || '—'}
      </span>
    ),
  },
  {
    key: 'credits',
    header: 'Credits',
    render: (course) => (
      <span className="whitespace-nowrap text-muted">{course.credits}</span>
    ),
  },
]

export function CoursesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('search') ?? ''
  const status = readCourseStatus(searchParams.get('status'))
  const page = readPositiveInteger(searchParams.get('page'), 1)
  const perPage = Math.min(
    readPositiveInteger(searchParams.get('per_page'), 10),
    100,
  )
  const query: CourseListQuery = { search, status, page, perPage }
  const { data, error, isLoading, retry } = useCourses(query)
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

  return (
    <>
      <PageHeader
        eyebrow="Directory"
        title="Courses"
        description="Search and review the school's course catalog."
        actions={
          data ? (
            <Badge variant="neutral">{data.course_count} courses total</Badge>
          ) : undefined
        }
      />

      <Card className="mb-6 p-4 sm:p-5">
        <form
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          key={search}
          onSubmit={handleSearch}
        >
          <div className="sm:col-span-2">
            <FormField label="Search" htmlFor="course-search">
              <Input
                autoComplete="off"
                defaultValue={search}
                id="course-search"
                name="search"
                placeholder="Course title or code"
                type="search"
              />
            </FormField>
          </div>
          <FormField label="Status" htmlFor="course-status">
            <Select
              id="course-status"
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
          <FormField label="Per page" htmlFor="course-per-page">
            <Select
              id="course-per-page"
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
              Search courses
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
          <TableSkeleton columns={4} rows={5} />
        ) : error ? (
          <div className="p-5">
            <ErrorState
              title="Courses could not be loaded"
              description={error}
              onRetry={retry}
            />
          </div>
        ) : data?.course.length === 0 ? (
          <EmptyState
            title="No courses found"
            description={
              search || status
                ? 'Try changing or clearing the search and filters.'
                : 'There are no courses to display yet.'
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
              caption="Courses"
              columns={courseColumns}
              rows={data.course}
              getRowKey={(course) => course.id}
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
