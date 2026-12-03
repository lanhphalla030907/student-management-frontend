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
import {
  cancelEnrollment,
  deleteEnrollment,
} from '../enrollments-api'
import { EnrollmentForm } from '../components/EnrollmentForm'
import { useEnrollments } from '../hooks/useEnrollments'
import type {
  Enrollment,
  EnrollmentListQuery,
  EnrollmentStatus,
} from '../types'

function readEnrollmentStatus(value: string | null): EnrollmentStatus | '' {
  return value === 'enrolled' || value === 'dropped' || value === 'completed'
    ? value
    : ''
}

function readPositiveInteger(value: string | null, fallback: number): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

function readOptionalPositiveInteger(value: string | null): number | null {
  if (value === null) {
    return null
  }

  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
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

const enrollmentColumns: TableColumn<Enrollment>[] = [
  {
    key: 'student',
    header: 'Student',
    render: (enrollment) => (
      <div>
        <p className="font-semibold text-ink">
          {enrollment.student.name ?? 'Student unavailable'}
        </p>
        <p className="mt-1 text-xs text-muted">
          {enrollment.student.email ?? '—'}
        </p>
      </div>
    ),
  },
  {
    key: 'course',
    header: 'Course',
    render: (enrollment) => (
      <div>
        <p className="font-medium text-ink">
          {enrollment.course_offering.course.title ?? 'Course unavailable'}
        </p>
        <p className="mt-1 text-xs text-muted">
          {enrollment.course_offering.course.code ?? '—'}
          {enrollment.course_offering.id !== null &&
            ` · Offering #${enrollment.course_offering.id}`}
        </p>
      </div>
    ),
  },
  {
    key: 'class_group',
    header: 'Class group',
    render: (enrollment) => (
      <div>
        <p className="font-medium text-ink">
          {enrollment.course_offering.class_group.name ??
            'Class group unavailable'}
        </p>
        <p className="mt-1 text-xs text-muted">
          {enrollment.course_offering.class_group.code ?? '—'}
        </p>
      </div>
    ),
  },
  {
    key: 'academic_period',
    header: 'Academic period',
    render: (enrollment) => (
      <div>
        <p className="font-medium text-ink">
          {enrollment.course_offering.academic_year ?? '—'}
        </p>
        <p className="mt-1 text-xs text-muted">
          {enrollment.course_offering.term ?? '—'}
        </p>
      </div>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    render: (enrollment) => (
      <Badge
        variant={
          enrollment.status === 'enrolled'
            ? 'success'
            : enrollment.status === 'completed'
              ? 'info'
              : 'neutral'
        }
      >
        {enrollment.status}
      </Badge>
    ),
  },
  {
    key: 'dates',
    header: 'Enrollment dates',
    className: 'whitespace-nowrap text-muted',
    render: (enrollment) => (
      <div className="space-y-1 text-xs">
        <p>Enrolled: {formatDate(enrollment.enrolled_at)}</p>
        <p>Created: {formatDate(enrollment.created_at)}</p>
        <p>Updated: {formatDate(enrollment.updated_at)}</p>
      </div>
    ),
  },
]

export function EnrollmentsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { user } = useAuth()
  const canManage = user?.role === 'admin'
  const [formKey, setFormKey] = useState(0)
  const [formEnrollment, setFormEnrollment] = useState<Enrollment | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [pendingAction, setPendingAction] = useState<{
    type: 'cancel' | 'delete'
    enrollment: Enrollment
  } | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [isActing, setIsActing] = useState(false)
  const courseOfferingId = readOptionalPositiveInteger(
    searchParams.get('course_offering_id'),
  )
  const status = readEnrollmentStatus(searchParams.get('status'))
  const page = readPositiveInteger(searchParams.get('page'), 1)
  const perPage = Math.min(
    readPositiveInteger(searchParams.get('per_page'), 10),
    100,
  )
  const query: EnrollmentListQuery = {
    courseOfferingId,
    status,
    page,
    perPage,
  }
  const { data, error, isLoading, retry } = useEnrollments(query)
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
  const columns: TableColumn<Enrollment>[] = canManage
    ? [
        ...enrollmentColumns,
        {
          key: 'actions',
          header: 'Actions',
          className: 'whitespace-nowrap',
          render: (enrollment) => (
            <div className="flex items-center gap-1">
              <Button
                size="sm"
                type="button"
                variant="ghost"
                onClick={() => openEditForm(enrollment)}
              >
                Edit
              </Button>
              {enrollment.status === 'enrolled' && (
                <Button
                  size="sm"
                  type="button"
                  variant="ghost"
                  onClick={() => promptAction('cancel', enrollment)}
                >
                  Cancel
                </Button>
              )}
              <Button
                className="text-danger-600 hover:text-danger-700"
                size="sm"
                type="button"
                variant="ghost"
                onClick={() => promptAction('delete', enrollment)}
              >
                Delete
              </Button>
            </div>
          ),
        },
      ]
    : enrollmentColumns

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

  function handleFilterSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    updateQuery({
      course_offering_id: String(
        formData.get('course_offering_id') ?? '',
      ).trim(),
      status: String(formData.get('status') ?? ''),
    })
  }

  function openCreateForm(): void {
    setSuccessMessage(null)
    setPendingAction(null)
    setActionError(null)
    setFormEnrollment(null)
    setFormKey((key) => key + 1)
    setIsFormOpen(true)
  }

  function openEditForm(enrollment: Enrollment): void {
    setSuccessMessage(null)
    setPendingAction(null)
    setActionError(null)
    setFormEnrollment(enrollment)
    setFormKey((key) => key + 1)
    setIsFormOpen(true)
  }

  function closeForm(): void {
    setIsFormOpen(false)
    setFormEnrollment(null)
    setFormKey((key) => key + 1)
  }

  function handleSaved(message: string): void {
    setSuccessMessage(message)
    closeForm()
    retry()
  }

  function promptAction(
    type: 'cancel' | 'delete',
    enrollment: Enrollment,
  ): void {
    setSuccessMessage(null)
    setActionError(null)
    setPendingAction({ type, enrollment })
  }

  async function handleAction(): Promise<void> {
    if (!pendingAction || isActing) {
      return
    }

    setIsActing(true)
    setActionError(null)

    try {
      if (pendingAction.type === 'cancel') {
        await cancelEnrollment(pendingAction.enrollment.id)
      } else {
        await deleteEnrollment(pendingAction.enrollment.id)
      }

      if (formEnrollment?.id === pendingAction.enrollment.id) {
        closeForm()
      }
      setSuccessMessage(
        pendingAction.type === 'cancel'
          ? 'Enrollment cancelled successfully.'
          : 'Enrollment deleted successfully.',
      )
      setPendingAction(null)
      retry()
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'The enrollment action could not be completed. Please try again.',
      )
    } finally {
      setIsActing(false)
    }
  }


  return (
    <>
      <PageHeader
        eyebrow="Academic"
        title="Enrollments"
        description="Review student enrollment records by course offering and status."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {pagination && (
              <Badge variant="neutral">
                {pagination.total} enrollments total
              </Badge>
            )}
            {canManage && (
              <Button
                disabled={isActing}
                type="button"
                onClick={openCreateForm}
              >
                Create enrollment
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

      {pendingAction && (
        <Alert className="mb-6" tone="warning">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">
                {pendingAction.type === 'cancel'
                  ? `Cancel enrollment for ${
                      pendingAction.enrollment.student.name ?? 'this student'
                    }?`
                  : `Delete enrollment for ${
                      pendingAction.enrollment.student.name ?? 'this student'
                    }?`}
              </p>
              <p className="mt-1 text-xs">
                {pendingAction.type === 'cancel'
                  ? 'The enrollment status will change to dropped.'
                  : 'This removes the enrollment record and cannot be undone.'}
              </p>
              {actionError && <p className="mt-2 text-xs">{actionError}</p>}
            </div>
            <div className="flex shrink-0 gap-2">
              <Button
                loading={isActing}
                size="sm"
                type="button"
                variant={pendingAction.type === 'delete' ? 'danger' : 'primary'}
                onClick={handleAction}
              >
                {isActing
                  ? 'Saving…'
                  : pendingAction.type === 'cancel'
                    ? 'Cancel enrollment'
                    : 'Delete'}
              </Button>
              <Button
                disabled={isActing}
                size="sm"
                type="button"
                variant="secondary"
                onClick={() => {
                  setPendingAction(null)
                  setActionError(null)
                }}
              >
                Keep enrollment
              </Button>
            </div>
          </div>
        </Alert>
      )}

      {canManage && isFormOpen && (
        <EnrollmentForm
          key={formKey}
          enrollment={formEnrollment}
          onCancel={closeForm}
          onSaved={handleSaved}
        />
      )}

      <Card className="mb-6 p-4 sm:p-5">
        <form
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          key={`${courseOfferingId ?? ''}:${status}`}
          onSubmit={handleFilterSubmit}
        >
          <FormField
            label="Course offering ID"
            htmlFor="enrollment-course-offering"
          >
            <Input
              autoComplete="off"
              defaultValue={courseOfferingId ?? ''}
              id="enrollment-course-offering"
              min={1}
              name="course_offering_id"
              placeholder="Any course offering"
              step={1}
              type="number"
            />
          </FormField>
          <FormField label="Status" htmlFor="enrollment-status">
            <Select
              defaultValue={status}
              id="enrollment-status"
              name="status"
            >
              <option value="">All statuses</option>
              <option value="enrolled">Enrolled</option>
              <option value="dropped">Dropped</option>
              <option value="completed">Completed</option>
            </Select>
          </FormField>
          <FormField label="Per page" htmlFor="enrollments-per-page">
            <Select
              id="enrollments-per-page"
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
          <div className="flex items-end gap-2 sm:col-span-2 xl:col-span-4">
            <Button type="submit" variant="secondary">
              Apply filters
            </Button>
            {(courseOfferingId !== null || status) && (
              <Button
                type="button"
                variant="ghost"
                onClick={() =>
                  updateQuery({ course_offering_id: '', status: '' })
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
          <TableSkeleton columns={canManage ? 7 : 6} rows={5} />
        ) : error ? (
          <div className="p-5">
            <ErrorState
              title="Enrollments could not be loaded"
              description={error}
              onRetry={retry}
            />
          </div>
        ) : data?.data.length === 0 ? (
          <EmptyState
            title="No enrollments found"
            description={
              courseOfferingId !== null || status
                ? 'Try changing or clearing the filters.'
                : 'There are no enrollments to display yet.'
            }
            action={
              courseOfferingId !== null || status ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    updateQuery({ course_offering_id: '', status: '' })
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
              caption="Enrollments"
              columns={columns}
              rows={data.data}
              getRowKey={(enrollment) => enrollment.id}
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
