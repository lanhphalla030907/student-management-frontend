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
import { useAuth } from '../../auth/useAuth'
import { CourseForm } from '../components/CourseForm'
import { deleteCourse } from '../courses-api'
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
        <Link
          className="font-medium text-primary hover:underline"
          to={`/courses/${course.id}`}
        >
          {course.title}
        </Link>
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
      <span className="whitespace-nowrap text-muted tabular-nums">
        {course.credits}
      </span>
    ),
  },
]

export function CoursesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { user } = useAuth()
  const canManage = user?.role === 'admin'
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [formCourse, setFormCourse] = useState<Course | null>(null)
  const [formKey, setFormKey] = useState(0)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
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
  const hasFilters = Boolean(search || status)
  const columns: TableColumn<Course>[] = canManage
    ? [
        ...courseColumns,
        {
          key: 'actions',
          header: 'Actions',
          className: 'whitespace-nowrap',
          render: (course) => (
            <div className="flex items-center gap-1">
              <Button
                size="sm"
                type="button"
                variant="ghost"
                onClick={() => openEditForm(course)}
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
                  setDeleteTarget(course)
                }}
              >
                Delete
              </Button>
            </div>
          ),
        },
      ]
    : courseColumns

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
    setFormCourse(null)
    setFormKey((key) => key + 1)
    setIsFormOpen(true)
  }

  function openEditForm(course: Course): void {
    setSuccessMessage(null)
    setDeleteTarget(null)
    setDeleteError(null)
    setFormCourse(course)
    setFormKey((key) => key + 1)
    setIsFormOpen(true)
  }

  function closeForm(): void {
    setIsFormOpen(false)
    setFormCourse(null)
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
      await deleteCourse(deleteTarget.id)
      setSuccessMessage('Course deleted successfully.')
      setDeleteTarget(null)
      retry()
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : 'The course could not be deleted. Please try again.',
      )
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Academics"
        title="Courses"
        description="Search, filter, and review the school's course catalog."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {data && (
              <Badge dot={false} variant="neutral">
                {data.course_count} courses total
              </Badge>
            )}
            {canManage && (
              <Button
                disabled={isDeleting}
                type="button"
                onClick={openCreateForm}
              >
                Create course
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
              <p className="font-semibold">Delete {deleteTarget.title}?</p>
              <p className="mt-1 text-xs">
                This action cannot be undone.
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
                Keep course
              </Button>
            </div>
          </div>
        </Alert>
      )}

      {canManage && isFormOpen && (
        <CourseForm
          key={formKey}
          course={formCourse}
          onCancel={closeForm}
          onSaved={handleSaved}
        />
      )}

      <Card className="mb-5 p-4 sm:p-5">
        <form
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-12"
          key={search}
          onSubmit={handleSearch}
        >
          <div className="sm:col-span-2 xl:col-span-6">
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
          <div className="xl:col-span-3">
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
          </div>
          <div className="xl:col-span-3">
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
          </div>
          <div className="flex flex-col gap-2 border-t border-line pt-3 sm:col-span-2 sm:flex-row xl:col-span-12">
            <Button className="w-full sm:w-auto" type="submit">
              Search courses
            </Button>
            {hasFilters && (
              <Button
                className="w-full sm:w-auto"
                onClick={() => updateQuery({ search: '', status: '' })}
                type="button"
                variant="secondary"
              >
                Clear filters
              </Button>
            )}
          </div>
        </form>
      </Card>

      {status && (
        <div className="mb-4 flex items-center gap-2">
          <span className="text-sm text-muted">Status</span>
          <Badge
            dot={false}
            variant={status === 'active' ? 'success' : 'neutral'}
          >
            {status === 'active' ? 'Active' : 'Inactive'}
          </Badge>
        </div>
      )}

      <Card className="overflow-hidden">
        {isLoading ? (
          <TableSkeleton columns={canManage ? 5 : 4} rows={5} />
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
              hasFilters
                ? 'Try changing or clearing the search and filters.'
                : 'There are no courses to display yet.'
            }
            action={
              hasFilters ? (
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
              columns={columns}
              rows={data.course}
              getRowKey={(course) => course.id}
            />
            {pagination && (
              <Pagination
                currentPage={pagination.current_page}
                label="Course pagination"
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
    </>
  )
}
