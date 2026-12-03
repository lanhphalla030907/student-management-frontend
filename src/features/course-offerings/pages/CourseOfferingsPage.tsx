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
import { Select } from '../../../components/ui/Select'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import { useAuth } from '../../auth/useAuth'
import {
  deleteCourseOffering,
  removeCourseOfferingTeacher,
} from '../course-offerings-api'
import { CourseOfferingForm } from '../components/CourseOfferingForm'
import { CourseOfferingTeacherForm } from '../components/CourseOfferingTeacherForm'
import { useCourseOfferings } from '../hooks/useCourseOfferings'
import {
  getCourseOfferingTeacherName,
  getSubjectTeacherMutationError,
} from '../subject-teacher-utils'
import type {
  CourseOffering,
  CourseOfferingsListQuery,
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

const courseOfferingColumns: TableColumn<CourseOffering>[] = [
  {
    key: 'course',
    header: 'Course',
    render: (offering) => (
      <div>
        <p className="font-semibold text-ink">
          {offering.course.title ?? 'Course unavailable'}
        </p>
        <p className="mt-1 text-xs text-muted">
          {offering.course.code ?? '—'} · Offering #{offering.id}
        </p>
      </div>
    ),
  },
  {
    key: 'class_group',
    header: 'Class group',
    render: (offering) => (
      <div>
        <p className="font-medium text-ink">
          {offering.class_group.name ?? 'Class group unavailable'}
        </p>
        <p className="mt-1 text-xs text-muted">
          {offering.class_group.code ?? '—'}
        </p>
      </div>
    ),
  },
  {
    key: 'academic_period',
    header: 'Academic period',
    render: (offering) => (
      <div>
        <p className="font-medium text-ink">{offering.academic_year}</p>
        <p className="mt-1 text-xs text-muted">{offering.term ?? '—'}</p>
      </div>
    ),
  },
  {
    key: 'teacher',
    header: 'Subject teacher',
    render: (offering) =>
      offering.teacher ? (
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="font-medium text-ink">
              {getCourseOfferingTeacherName(offering.teacher)}
            </p>
            {offering.teacher.status &&
              offering.teacher.status !== 'active' && (
                <Badge variant="warning">{offering.teacher.status}</Badge>
              )}
          </div>
          <p className="mt-1 text-xs text-muted">
            {offering.teacher.employee_id ?? `Teacher #${offering.teacher.id}`}
            {offering.teacher.email ? ` · ${offering.teacher.email}` : ''}
          </p>
        </div>
      ) : (
        <Badge variant="neutral">Unassigned</Badge>
      ),
  },
  {
    key: 'status',
    header: 'Status',
    render: (offering) => (
      <Badge
        variant={
          offering.status === 'active'
            ? 'success'
            : offering.status === 'inactive'
              ? 'neutral'
              : 'info'
        }
      >
        {offering.status}
      </Badge>
    ),
  },
  {
    key: 'updated_at',
    header: 'Last updated',
    className: 'whitespace-nowrap text-muted',
    render: (offering) => formatDate(offering.updated_at),
  },
]

export function CourseOfferingsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { user } = useAuth()
  const canManage = user?.role === 'admin'
  const [formKey, setFormKey] = useState(0)
  const [formOffering, setFormOffering] = useState<CourseOffering | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [teacherFormKey, setTeacherFormKey] = useState(0)
  const [teacherFormOfferingId, setTeacherFormOfferingId] = useState<
    number | null
  >(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [removeTeacherTarget, setRemoveTeacherTarget] =
    useState<CourseOffering | null>(null)
  const [removeTeacherError, setRemoveTeacherError] = useState<string | null>(
    null,
  )
  const [isRemovingTeacher, setIsRemovingTeacher] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<CourseOffering | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const page = readPositiveInteger(searchParams.get('page'), 1)
  const perPage = Math.min(
    readPositiveInteger(searchParams.get('per_page'), 10),
    100,
  )
  const query: CourseOfferingsListQuery = { page, perPage }
  const { data, error, isLoading, retry } = useCourseOfferings(query)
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
  const columns: TableColumn<CourseOffering>[] = canManage
    ? [
        ...courseOfferingColumns,
        {
          key: 'actions',
          header: 'Actions',
          className: 'whitespace-nowrap',
          render: (offering) => (
            <div className="flex min-w-52 flex-wrap items-center gap-1">
              <Link
                className="inline-flex min-h-8 items-center rounded-control px-2 text-xs font-medium text-primary hover:bg-canvas"
                to={`/assessments?course_offering_id=${offering.id}`}
              >
                Assessments
              </Link>
              <Link
                className="inline-flex min-h-8 items-center rounded-control px-2 text-xs font-medium text-primary hover:bg-canvas"
                to={`/course-offerings/${offering.id}/grades`}
              >
                Grades
              </Link>
              <Button
                size="sm"
                type="button"
                variant="ghost"
                onClick={() => openTeacherForm(offering.id)}
              >
                {offering.teacher ? 'Replace teacher' : 'Assign teacher'}
              </Button>
              {offering.teacher && (
                <Button
                  className="text-danger-600 hover:text-danger-700"
                  size="sm"
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setSuccessMessage(null)
                    setDeleteTarget(null)
                    setDeleteError(null)
                    setRemoveTeacherError(null)
                    setRemoveTeacherTarget(offering)
                  }}
                >
                  Remove teacher
                </Button>
              )}
              <Button
                size="sm"
                type="button"
                variant="ghost"
                onClick={() => openEditForm(offering)}
              >
                Edit
              </Button>
              <Button
                size="sm"
                type="button"
                variant="ghost"
                onClick={() => {
                  setSuccessMessage(null)
                  setRemoveTeacherTarget(null)
                  setRemoveTeacherError(null)
                  setDeleteError(null)
                  setDeleteTarget(offering)
                }}
              >
                Delete
              </Button>
            </div>
          ),
        },
      ]
    : courseOfferingColumns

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
    setRemoveTeacherTarget(null)
    setRemoveTeacherError(null)
    closeTeacherForm()
    setFormOffering(null)
    setFormKey((key) => key + 1)
    setIsFormOpen(true)
  }

  function openEditForm(offering: CourseOffering): void {
    setSuccessMessage(null)
    setDeleteTarget(null)
    setDeleteError(null)
    setRemoveTeacherTarget(null)
    setRemoveTeacherError(null)
    closeTeacherForm()
    setFormOffering(offering)
    setFormKey((key) => key + 1)
    setIsFormOpen(true)
  }

  function closeForm(): void {
    setIsFormOpen(false)
    setFormOffering(null)
    setFormKey((key) => key + 1)
  }

  function handleSaved(message: string): void {
    setSuccessMessage(message)
    closeForm()
    retry()
  }

  function openTeacherForm(offeringId: number): void {
    setSuccessMessage(null)
    setDeleteTarget(null)
    setDeleteError(null)
    setRemoveTeacherTarget(null)
    setRemoveTeacherError(null)
    closeForm()
    setTeacherFormOfferingId(offeringId)
    setTeacherFormKey((key) => key + 1)
  }

  function closeTeacherForm(): void {
    setTeacherFormOfferingId(null)
    setTeacherFormKey((key) => key + 1)
  }

  function handleTeacherSaved(message: string): void {
    setSuccessMessage(message)
    closeTeacherForm()
    retry()
  }

  async function handleRemoveTeacher(): Promise<void> {
    if (!removeTeacherTarget || isRemovingTeacher) {
      return
    }

    setIsRemovingTeacher(true)
    setRemoveTeacherError(null)

    try {
      await removeCourseOfferingTeacher(removeTeacherTarget.id)
      if (teacherFormOfferingId === removeTeacherTarget.id) {
        closeTeacherForm()
      }
      setSuccessMessage('Subject teacher removed from course offering successfully.')
      setRemoveTeacherTarget(null)
      retry()
    } catch (error) {
      setRemoveTeacherError(
        getSubjectTeacherMutationError(
          error,
          'The subject teacher could not be removed. Please try again.',
        ),
      )
    } finally {
      setIsRemovingTeacher(false)
    }
  }

  async function handleDelete(): Promise<void> {
    if (!deleteTarget || isDeleting) {
      return
    }

    setIsDeleting(true)
    setDeleteError(null)

    try {
      await deleteCourseOffering(deleteTarget.id)
      if (formOffering?.id === deleteTarget.id) {
        closeForm()
      }
      if (teacherFormOfferingId === deleteTarget.id) {
        closeTeacherForm()
      }
      if (removeTeacherTarget?.id === deleteTarget.id) {
        setRemoveTeacherTarget(null)
        setRemoveTeacherError(null)
      }
      setSuccessMessage('Course offering deleted successfully.')
      setDeleteTarget(null)
      retry()
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : 'The course offering could not be deleted. Please try again.',
      )
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Academic"
        title="Course offerings"
        description="Review courses scheduled for class groups and academic periods."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {pagination && (
              <Badge variant="neutral">
                {pagination.total} offerings total
              </Badge>
            )}
            {canManage && (
              <Button
                disabled={isDeleting || isRemovingTeacher}
                type="button"
                onClick={openCreateForm}
              >
                Create course offering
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

      {canManage && removeTeacherTarget && (
        <Alert className="mb-6" tone="warning">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">
                Remove{' '}
                {removeTeacherTarget.teacher
                  ? getCourseOfferingTeacherName(removeTeacherTarget.teacher)
                  : 'the assigned subject teacher'}{' '}
                from{' '}
                {removeTeacherTarget.course.title ?? 'this course offering'} (
                {removeTeacherTarget.class_group.name ?? 'this class group'})?
              </p>
              <p className="mt-1 text-xs">
                The course offering will remain active without an assigned
                subject teacher until a replacement is chosen.
              </p>
              {removeTeacherError && (
                <p className="mt-2 text-xs text-danger-700">
                  {removeTeacherError}
                </p>
              )}
            </div>
            <div className="flex shrink-0 gap-2">
              <Button
                loading={isRemovingTeacher}
                size="sm"
                type="button"
                variant="danger"
                onClick={handleRemoveTeacher}
              >
                {isRemovingTeacher ? 'Removing…' : 'Remove teacher'}
              </Button>
              <Button
                disabled={isRemovingTeacher}
                size="sm"
                type="button"
                variant="secondary"
                onClick={() => {
                  setRemoveTeacherTarget(null)
                  setRemoveTeacherError(null)
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        </Alert>
      )}

      {canManage && deleteTarget && (
        <Alert className="mb-6" tone="warning">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">
                Delete{' '}
                {deleteTarget.course.title ?? 'this course offering'} for{' '}
                {deleteTarget.class_group.name ?? 'this class group'}?
              </p>
              <p className="mt-1 text-xs">
                This removes the offering and cannot be undone.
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
                Cancel
              </Button>
            </div>
          </div>
        </Alert>
      )}

      {canManage && isFormOpen && (
        <CourseOfferingForm
          key={formKey}
          offering={formOffering}
          onCancel={closeForm}
          onSaved={handleSaved}
        />
      )}

      {canManage && teacherFormOfferingId !== null && (
        <CourseOfferingTeacherForm
          key={teacherFormKey}
          offeringId={teacherFormOfferingId}
          onCancel={closeTeacherForm}
          onSaved={handleTeacherSaved}
        />
      )}

      <Card className="mb-6 flex flex-col gap-4 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
        <div>
          <p className="text-sm font-semibold text-ink">Course offerings</p>
          <p className="mt-1 text-sm text-muted">
            Browse scheduled courses by class group and academic period.
          </p>
        </div>
        <div className="w-full sm:max-w-44">
          <FormField label="Per page" htmlFor="course-offerings-per-page">
            <Select
              id="course-offerings-per-page"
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
      </Card>

      <Card className="overflow-hidden">
        {isLoading ? (
          <TableSkeleton columns={canManage ? 7 : 6} rows={5} />
        ) : error ? (
          <div className="p-5">
            <ErrorState
              title="Course offerings could not be loaded"
              description={error}
              onRetry={retry}
            />
          </div>
        ) : data?.data.length === 0 ? (
          <EmptyState
            title="No course offerings found"
            description="There are no course offerings to display yet."
          />
        ) : data ? (
          <>
            <DataTable
              caption="Course offerings"
              columns={columns}
              rows={data.data}
              getRowKey={(offering) => offering.id}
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
                      updateQuery({
                        page: String(pagination.current_page - 1),
                      })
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
                      updateQuery({
                        page: String(pagination.current_page + 1),
                      })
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
