import { type FormEvent, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Alert, EmptyState, ErrorState } from '../../../components/ui/Feedback'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
import { FormField } from '../../../components/ui/FormField'
import { PageHeader } from '../../../components/ui/PageHeader'
import { Pagination } from '../../../components/ui/Pagination'
import { Select } from '../../../components/ui/Select'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import { ApiError } from '../../../lib/api-client'
import { useAuth } from '../../auth/useAuth'
import { useCourseOfferings } from '../../course-offerings/hooks/useCourseOfferings'
import type { CourseOffering } from '../../course-offerings/types'
import { isManualAssessmentType } from '../assessment-types'
import {
  createAssessment,
  deleteAssessment,
  updateAssessment,
} from '../assessments-api'
import { AssessmentForm } from '../components/AssessmentForm'
import { useAssessments } from '../hooks/useAssessments'
import type { Assessment, AssessmentInput } from '../types'

function readPositiveInteger(value: string | null, fallback: number): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

function formatOffering(offering: CourseOffering): string {
  return [
    offering.course.title ?? 'Course unavailable',
    offering.class_group.name ?? 'Class group unavailable',
    offering.academic_year,
    offering.term,
  ]
    .filter(Boolean)
    .join(' · ')
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback
}

export function AssessmentsPage() {
  const { user } = useAuth()
  const isTeacher = user?.role === 'teacher'
  const canManageManualAssessments =
    user?.role === 'admin' || user?.role === 'teacher'
  const [searchParams, setSearchParams] = useSearchParams()
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [formAssessment, setFormAssessment] = useState<Assessment | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Assessment | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const offeringIdValue = searchParams.get('course_offering_id')
  const offeringId = offeringIdValue
    ? readPositiveInteger(offeringIdValue, 0) || null
    : null
  const page = readPositiveInteger(searchParams.get('page'), 1)
  const perPage = Math.min(
    readPositiveInteger(searchParams.get('per_page'), 10),
    100,
  )
  const offerings = useCourseOfferings({ page: 1, perPage: 100 })
  const assessments = useAssessments(offeringId, { page, perPage })
  const offeringList = offerings.data?.data ?? []
  const selectedOffering = offeringList.find(
    (item) => item.id === offeringId,
  )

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

  function closeForm(): void {
    setIsFormOpen(false)
    setFormAssessment(null)
    setFieldErrors({})
    setFormError(null)
  }

  function openCreateForm(): void {
    setFormAssessment(null)
    setFieldErrors({})
    setFormError(null)
    setSuccessMessage(null)
    setIsFormOpen(true)
  }

  function openEditForm(assessment: Assessment): void {
    setFormAssessment(assessment)
    setFieldErrors({})
    setFormError(null)
    setSuccessMessage(null)
    setIsFormOpen(true)
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault()
    if (offeringId === null || isSaving) {
      return
    }

    setFieldErrors({})
    setFormError(null)
    setSuccessMessage(null)
    const formData = new FormData(event.currentTarget)
    const type = String(formData.get('type') ?? '')
    if (!isManualAssessmentType(type)) {
      setFormError('Choose a supported assessment type.')
      return
    }

    const input: AssessmentInput = {
      title: String(formData.get('title') ?? '').trim(),
      type,
      max_score: String(formData.get('max_score') ?? ''),
      weight: String(formData.get('weight') ?? ''),
      description: String(formData.get('description') ?? '').trim() || null,
    }

    setIsSaving(true)
    try {
      if (formAssessment) {
        await updateAssessment(formAssessment.id, input)
        setSuccessMessage('Assessment updated successfully.')
      } else {
        await createAssessment(offeringId, input)
        setSuccessMessage('Assessment created successfully.')
      }
      closeForm()
      assessments.retry()
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(error.validationErrors)
      }
      setFormError(
        getErrorMessage(error, 'The assessment could not be saved.'),
      )
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete(): Promise<void> {
    if (!deleteTarget || isDeleting) {
      return
    }

    setIsDeleting(true)
    setDeleteError(null)
    try {
      await deleteAssessment(deleteTarget.id)
      setSuccessMessage('Assessment deleted successfully.')
      setDeleteTarget(null)
      assessments.retry()
    } catch (error) {
      setDeleteError(
        getErrorMessage(error, 'The assessment could not be deleted.'),
      )
    } finally {
      setIsDeleting(false)
    }
  }

  const columns: TableColumn<Assessment>[] = [
    {
      key: 'title',
      header: 'Assessment',
      render: (assessment) => {
        const isAutomatic =
          Boolean(assessment.is_automatic) || assessment.type === 'attendance'

        return (
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-medium text-ink">{assessment.title}</p>
              {isAutomatic ? (
                <Badge dot={false} variant="info">
                  Automatic
                </Badge>
              ) : null}
            </div>
            <p className="mt-1 text-xs capitalize text-muted">
              {assessment.type}
            </p>
          </div>
        )
      },
    },
    {
      key: 'max_score',
      header: 'Maximum score',
      className: 'whitespace-nowrap tabular-nums',
      render: (assessment) => assessment.max_score,
    },
    {
      key: 'weight',
      header: 'Weight',
      className: 'whitespace-nowrap tabular-nums',
      render: (assessment) => `${assessment.weight}%`,
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'whitespace-nowrap',
      render: (assessment) => {
        const isAutomatic =
          Boolean(assessment.is_automatic) || assessment.type === 'attendance'

        if (isAutomatic) {
          return (
            <span className="text-xs text-muted">
              Calculated from attendance
            </span>
          )
        }

        return (
          <div className="flex items-center gap-1">
            <Link
              className="inline-flex min-h-8 items-center rounded-control border border-line bg-surface px-3 text-xs font-medium text-ink hover:bg-canvas"
              to={`/assessments/${assessment.id}/scores`}
            >
              Scores
            </Link>
            {canManageManualAssessments ? (
              <>
                <Button
                  size="sm"
                  type="button"
                  variant="ghost"
                  onClick={() => openEditForm(assessment)}
                >
                  Edit
                </Button>
                <Button
                  size="sm"
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setDeleteError(null)
                    setDeleteTarget(assessment)
                  }}
                >
                  Delete
                </Button>
              </>
            ) : null}
          </div>
        )
      },
    },
  ]

  return (
    <>
      <PageHeader
        eyebrow="Academics"
        title="Assessments"
        description="Manage assessments and scores for a course offering."
        actions={
          assessments.data ? (
            <Badge dot={false} variant="neutral">
              {assessments.data.pagination.total} assessments
            </Badge>
          ) : undefined
        }
      />

      {successMessage && (
        <Alert className="mb-4" tone="success">
          {successMessage}
        </Alert>
      )}
      {formError && (
        <Alert className="mb-4" tone="error">
          {formError}
        </Alert>
      )}
      {offerings.error && (
        <Alert
          className="mb-4 flex flex-wrap items-center justify-between gap-3"
          tone="error"
        >
          <span>{offerings.error}</span>
          <Button
            size="sm"
            type="button"
            variant="secondary"
            onClick={offerings.retry}
          >
            Retry course offerings
          </Button>
        </Alert>
      )}

      <Card className="mb-5 p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="w-full sm:max-w-2xl">
            <FormField
              htmlFor="assessment-course-offering"
              label="Course offering"
            >
              <Select
                disabled={offerings.isLoading}
                id="assessment-course-offering"
                value={offeringId ? String(offeringId) : ''}
                onChange={(event) =>
                  updateQuery({
                    course_offering_id: event.currentTarget.value,
                    page: '',
                  })
                }
              >
                <option value="">
                  {offerings.isLoading
                    ? 'Loading course offerings…'
                    : 'Select a course offering'}
                </option>
                {offeringList.map((offering) => (
                  <option key={offering.id} value={offering.id}>
                    {formatOffering(offering)}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>
          {canManageManualAssessments ? (
            <Button
              disabled={offeringId === null || offerings.isLoading}
              type="button"
              onClick={openCreateForm}
            >
              Create assessment
            </Button>
          ) : null}
        </div>
        {selectedOffering && (
          <p className="mt-3 text-xs text-muted">
            Selected: {formatOffering(selectedOffering)}
          </p>
        )}
        {offerings.data?.data.length === 0 && (
          <p className="mt-3 text-sm text-muted">
            {isTeacher
              ? 'No course offerings are currently assigned to your teacher account.'
              : 'No course offerings are available.'}
          </p>
        )}
      </Card>

      {isFormOpen && (
        <AssessmentForm
          assessment={formAssessment}
          fieldErrors={fieldErrors}
          isSaving={isSaving}
          onCancel={closeForm}
          onSubmit={handleSubmit}
        />
      )}

      {deleteTarget && (
        <Alert className="mb-5" tone="warning">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">
                Delete assessment “{deleteTarget.title}”?
              </p>
              <p className="mt-1 text-xs">
                The backend prevents deletion while scores exist.
              </p>
              {deleteError && (
                <p className="mt-2 text-xs" role="alert">
                  {deleteError}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                loading={isDeleting}
                size="sm"
                type="button"
                variant="danger"
                onClick={handleDelete}
              >
                Delete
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

      <Card className="overflow-hidden">
        {offeringId === null ? (
          <EmptyState
            title="Select a course offering"
            description="Choose a course offering to load its assessments."
          />
        ) : assessments.isLoading ? (
          <TableSkeleton columns={4} rows={5} />
        ) : assessments.error ? (
          <div className="p-5">
            <ErrorState
              description={assessments.error}
              onRetry={assessments.retry}
              title="Assessments could not be loaded"
            />
          </div>
        ) : assessments.data?.data.length === 0 ? (
          <EmptyState
            title="No assessments"
            description="Create an assessment for this course offering."
          />
        ) : assessments.data ? (
          <>
            <DataTable
              caption="Assessments"
              columns={columns}
              getRowKey={(assessment) => assessment.id}
              rows={assessments.data.data}
            />
            <div className="border-t border-line">
              <Pagination
                currentPage={assessments.data.pagination.current_page}
                label="Assessment pagination"
                lastPage={assessments.data.pagination.last_page}
                onPageChange={(nextPage) =>
                  updateQuery({ page: String(nextPage) })
                }
                perPage={assessments.data.pagination.per_page}
                total={assessments.data.pagination.total}
              />
            </div>
            <div className="flex justify-end border-t border-line p-4">
              <div className="w-28">
                <FormField
                  htmlFor="assessments-per-page"
                  label="Per page"
                >
                  <Select
                    id="assessments-per-page"
                    value={String(perPage)}
                    onChange={(event) =>
                      updateQuery({
                        per_page: event.currentTarget.value,
                        page: '',
                      })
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
          </>
        ) : null}
      </Card>
    </>
  )
}
