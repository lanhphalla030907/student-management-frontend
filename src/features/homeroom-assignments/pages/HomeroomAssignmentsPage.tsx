import { useState } from 'react'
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
import { PageHeader } from '../../../components/ui/PageHeader'
import { Pagination } from '../../../components/ui/Pagination'
import { Select } from '../../../components/ui/Select'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import { useAcademicYears } from '../../academic-periods/hooks/useAcademicYears'
import { useAuth } from '../../auth/useAuth'
import { useClassGroups } from '../../class-groups/hooks/useClassGroups'
import { useTeachers } from '../../teachers/hooks/useTeachers'
import { HomeroomAssignmentForm } from '../components/HomeroomAssignmentForm'
import { deleteHomeroomAssignment } from '../homeroom-assignments-api'
import { useHomeroomAssignments } from '../hooks/useHomeroomAssignments'
import type { HomeroomAssignment, HomeroomAssignmentListQuery } from '../types'

function readPositiveInteger(value: string | null, fallback: number): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

function readOptionalPositiveInteger(value: string | null): number | null {
  if (!value) {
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

function getTeacherDisplayName(assignment: HomeroomAssignment): string {
  const fullName = [
    assignment.teacher.first_name,
    assignment.teacher.last_name,
  ]
    .filter(Boolean)
    .join(' ')

  return fullName || `Teacher #${assignment.teacher_id}`
}

const assignmentColumns: TableColumn<HomeroomAssignment>[] = [
  {
    key: 'teacher',
    header: 'Homeroom teacher',
    render: (assignment) => (
      <div>
        <p className="font-semibold text-ink">
          {getTeacherDisplayName(assignment)}
        </p>
        <p className="mt-1 text-xs text-muted">
          {assignment.teacher.employee_id ?? `Teacher #${assignment.teacher_id}`}
          {assignment.teacher.email ? ` · ${assignment.teacher.email}` : ''}
        </p>
      </div>
    ),
  },
  {
    key: 'class_group',
    header: 'Class group',
    render: (assignment) => (
      <div>
        <p className="font-medium text-ink">
          {assignment.class_group.name ??
            `Class group #${assignment.class_group_id}`}
        </p>
        <p className="mt-1 text-xs text-muted">
          {assignment.class_group.code ?? '—'}
        </p>
      </div>
    ),
  },
  {
    key: 'academic_year',
    header: 'Academic year',
    render: (assignment) => (
      <div>
        <p className="font-medium text-ink">
          {assignment.academic_year.name ??
            `Year #${assignment.academic_year_id}`}
        </p>
        {assignment.academic_year.starts_on &&
          assignment.academic_year.ends_on && (
            <p className="mt-1 text-xs text-muted">
              {assignment.academic_year.starts_on} –{' '}
              {assignment.academic_year.ends_on}
            </p>
          )}
      </div>
    ),
  },
  {
    key: 'updated_at',
    header: 'Last updated',
    className: 'whitespace-nowrap text-muted',
    render: (assignment) => (
      <div>
        <p>{formatDate(assignment.updated_at)}</p>
        <p className="mt-1 text-xs text-muted">
          Created {formatDate(assignment.created_at)}
        </p>
      </div>
    ),
  },
]

export function HomeroomAssignmentsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { user } = useAuth()
  const canManage = user?.role === 'admin'
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingAssignmentId, setEditingAssignmentId] = useState<number | null>(
    null,
  )
  const [formKey, setFormKey] = useState(0)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<HomeroomAssignment | null>(
    null,
  )
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const academicYearId = readOptionalPositiveInteger(
    searchParams.get('academic_year_id'),
  )
  const classGroupId = readOptionalPositiveInteger(
    searchParams.get('class_group_id'),
  )
  const teacherId = readOptionalPositiveInteger(searchParams.get('teacher_id'))
  const page = readPositiveInteger(searchParams.get('page'), 1)
  const perPage = Math.min(
    readPositiveInteger(searchParams.get('per_page'), 10),
    100,
  )

  const query: HomeroomAssignmentListQuery = {
    academicYearId,
    classGroupId,
    teacherId,
    page,
    perPage,
  }

  const { data, error, isLoading, retry } = useHomeroomAssignments(query)
  const academicYears = useAcademicYears({ page: 1, perPage: 100 })
  const classGroups = useClassGroups({ page: 1, perPage: 100 })
  const teachers = useTeachers({
    search: '',
    status: '',
    page: 1,
    perPage: 100,
  })

  const assignments = data?.homeroom_assignments ?? []
  const pagination = data?.pagination
  const hasFilters =
    academicYearId !== null || classGroupId !== null || teacherId !== null

  const columns: TableColumn<HomeroomAssignment>[] = canManage
    ? [
        ...assignmentColumns,
        {
          key: 'actions',
          header: 'Actions',
          className: 'whitespace-nowrap',
          render: (assignment) => (
            <div className="flex items-center gap-1">
              <Button
                size="sm"
                type="button"
                variant="ghost"
                onClick={() => openEditForm(assignment.id)}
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
                  setDeleteTarget(assignment)
                }}
              >
                Delete
              </Button>
            </div>
          ),
        },
      ]
    : assignmentColumns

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

  function clearFilters(): void {
    updateQuery({
      academic_year_id: '',
      class_group_id: '',
      teacher_id: '',
    })
  }

  function openCreateForm(): void {
    setSuccessMessage(null)
    setDeleteTarget(null)
    setDeleteError(null)
    setEditingAssignmentId(null)
    setFormKey((key) => key + 1)
    setIsFormOpen(true)
  }

  function openEditForm(assignmentId: number): void {
    setSuccessMessage(null)
    setDeleteTarget(null)
    setDeleteError(null)
    setEditingAssignmentId(assignmentId)
    setFormKey((key) => key + 1)
    setIsFormOpen(true)
  }

  function closeForm(): void {
    setIsFormOpen(false)
    setEditingAssignmentId(null)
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
      await deleteHomeroomAssignment(deleteTarget.id)
      if (editingAssignmentId === deleteTarget.id) {
        closeForm()
      }
      setSuccessMessage('Homeroom assignment deleted successfully.')
      setDeleteTarget(null)
      retry()
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : 'The homeroom assignment could not be deleted. Please try again.',
      )
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Academics"
        title="Homeroom assignments"
        description="Assign one homeroom teacher per class group for each academic year."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {pagination && (
              <Badge variant="neutral">
                {pagination.total} assignments total
              </Badge>
            )}
            {canManage && (
              <Button
                disabled={isDeleting}
                type="button"
                onClick={openCreateForm}
              >
                Assign homeroom teacher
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
                Remove {getTeacherDisplayName(deleteTarget)} as homeroom teacher
                for{' '}
                {deleteTarget.class_group.name ??
                  `Class group #${deleteTarget.class_group_id}`}{' '}
                (
                {deleteTarget.academic_year.name ??
                  `Year #${deleteTarget.academic_year_id}`}
                )?
              </p>
              <p className="mt-1 text-xs">
                This removes the homeroom assignment for this academic year.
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
        <HomeroomAssignmentForm
          key={formKey}
          assignmentId={editingAssignmentId}
          onCancel={closeForm}
          onSaved={handleSaved}
        />
      )}

      <Card className="mb-6 p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <FormField
            htmlFor="homeroom-filter-academic-year"
            label="Academic year"
          >
            <Select
              id="homeroom-filter-academic-year"
              value={academicYearId ? String(academicYearId) : ''}
              onChange={(event) =>
                updateQuery({ academic_year_id: event.currentTarget.value })
              }
            >
              <option value="">All academic years</option>
              {(academicYears.data?.academic_years ?? []).map((year) => (
                <option key={year.id} value={String(year.id)}>
                  {year.name}
                  {year.is_current ? ' (Current)' : ''}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField htmlFor="homeroom-filter-class-group" label="Class group">
            <Select
              id="homeroom-filter-class-group"
              value={classGroupId ? String(classGroupId) : ''}
              onChange={(event) =>
                updateQuery({ class_group_id: event.currentTarget.value })
              }
            >
              <option value="">All class groups</option>
              {(classGroups.data?.data ?? []).map((classGroup) => (
                <option key={classGroup.id} value={String(classGroup.id)}>
                  {classGroup.name} ({classGroup.code})
                </option>
              ))}
            </Select>
          </FormField>

          <FormField htmlFor="homeroom-filter-teacher" label="Teacher">
            <Select
              id="homeroom-filter-teacher"
              value={teacherId ? String(teacherId) : ''}
              onChange={(event) =>
                updateQuery({ teacher_id: event.currentTarget.value })
              }
            >
              <option value="">All teachers</option>
              {(teachers.data?.teachers ?? []).map((teacher) => (
                <option key={teacher.id} value={String(teacher.id)}>
                  {teacher.first_name} {teacher.last_name} ({teacher.employee_id}
                  )
                </option>
              ))}
            </Select>
          </FormField>

          <FormField htmlFor="homeroom-filter-per-page" label="Per page">
            <Select
              id="homeroom-filter-per-page"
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

          <div className="flex items-end">
            <Button
              className="w-full"
              disabled={!hasFilters}
              type="button"
              variant="secondary"
              onClick={clearFilters}
            >
              Clear filters
            </Button>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        {isLoading ? (
          <TableSkeleton columns={canManage ? 5 : 4} rows={5} />
        ) : error ? (
          <div className="p-5">
            <ErrorState
              title="Homeroom assignments could not be loaded"
              description={error}
              onRetry={retry}
            />
          </div>
        ) : assignments.length === 0 ? (
          <EmptyState
            title={
              hasFilters
                ? 'No matching homeroom assignments'
                : 'No homeroom assignments yet'
            }
            description={
              hasFilters
                ? 'Try adjusting or clearing your filters to view other homeroom assignments.'
                : 'Assign a homeroom teacher to a class group for an academic year to get started.'
            }
            action={
              hasFilters ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={clearFilters}
                >
                  Clear filters
                </Button>
              ) : canManage ? (
                <Button type="button" onClick={openCreateForm}>
                  Assign homeroom teacher
                </Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <DataTable
              caption="Homeroom teacher assignments"
              columns={columns}
              rows={assignments}
              getRowKey={(assignment) => assignment.id}
            />
            {pagination && (
              <Pagination
                currentPage={pagination.current_page}
                label="Homeroom assignments pagination"
                lastPage={pagination.last_page}
                perPage={pagination.per_page}
                total={pagination.total}
                onPageChange={(nextPage) =>
                  updateQuery({ page: String(nextPage) }, false)
                }
              />
            )}
          </>
        )}
      </Card>
    </>
  )
}
