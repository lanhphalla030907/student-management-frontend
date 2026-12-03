import { type FormEvent, useState } from 'react'
import { Link, useParams } from 'react-router'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
import { Alert, EmptyState, ErrorState } from '../../../components/ui/Feedback'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { PageHeader } from '../../../components/ui/PageHeader'
import { Pagination } from '../../../components/ui/Pagination'
import { Select } from '../../../components/ui/Select'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import { ApiError } from '../../../lib/api-client'
import { useCourseOfferingEnrollments } from '../../enrollments/hooks/useEnrollments'
import type { CourseOfferingEnrollmentQuery } from '../../enrollments/types'
import {
  createAssessmentScore,
  updateAssessmentScore,
} from '../assessments-api'
import { useAssessment, useAssessmentScores } from '../hooks/useAssessments'
import type {
  AssessmentScore,
  AssessmentScoreInput,
} from '../types'

function readPositiveInteger(value: string | undefined, fallback: number): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback
}

export function AssessmentScoresPage() {
  const { assessmentId: routeAssessmentId } = useParams()
  const assessmentId = readPositiveInteger(routeAssessmentId, 0) || null
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)
  const [scoreForm, setScoreForm] = useState<AssessmentScore | 'create' | null>(
    null,
  )
  const [enrollmentSearchInput, setEnrollmentSearchInput] = useState('')
  const [enrollmentSearch, setEnrollmentSearch] = useState('')
  const [enrollmentPage, setEnrollmentPage] = useState(1)
  const [isSaving, setIsSaving] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const assessment = useAssessment(assessmentId)
  const scores = useAssessmentScores(assessmentId, { page, perPage })
  const courseOfferingId = assessment.data?.course_offering.id ?? null
  const isCreating = scoreForm === 'create'
  const rosterQuery: CourseOfferingEnrollmentQuery | null =
    isCreating && courseOfferingId !== null
      ? {
          courseOfferingId,
          search: enrollmentSearch,
          status: '',
          page: enrollmentPage,
          perPage: 10,
        }
      : null
  const roster = useCourseOfferingEnrollments(rosterQuery)
  const existingEnrollmentIds = new Set(
    (scores.data?.data ?? [])
      .map((score) => score.enrollment.id)
      .filter((id): id is number => id !== null),
  )
  const eligibleEnrollments = (roster.data?.data ?? []).filter(
    (enrollment) =>
      enrollment.status !== 'dropped' &&
      !existingEnrollmentIds.has(enrollment.id),
  )

  function closeScoreForm(): void {
    setScoreForm(null)
    setFieldErrors({})
    setFormError(null)
  }

  function openCreateForm(): void {
    setScoreForm('create')
    setFieldErrors({})
    setFormError(null)
    setSuccessMessage(null)
    setEnrollmentPage(1)
  }

  function openEditForm(score: AssessmentScore): void {
    setScoreForm(score)
    setFieldErrors({})
    setFormError(null)
    setSuccessMessage(null)
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault()
    if (!scoreForm || isSaving) {
      return
    }

    setFieldErrors({})
    setFormError(null)
    setSuccessMessage(null)
    const formData = new FormData(event.currentTarget)
    const score = String(formData.get('score') ?? '')
    const remarks = String(formData.get('remarks') ?? '').trim() || null

    setIsSaving(true)
    try {
      if (scoreForm === 'create' && assessmentId !== null) {
        const enrollmentId = Number(formData.get('enrollment_id') ?? 0)
        const input: AssessmentScoreInput = {
          enrollment_id: enrollmentId,
          score,
          remarks,
        }
        await createAssessmentScore(assessmentId, input)
        setSuccessMessage('Assessment score created successfully.')
      } else if (scoreForm !== 'create') {
        await updateAssessmentScore(scoreForm.id, { score, remarks })
        setSuccessMessage('Assessment score updated successfully.')
      }

      closeScoreForm()
      scores.retry()
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(error.validationErrors)
      }
      setFormError(
        getErrorMessage(error, 'The assessment score could not be saved.'),
      )
    } finally {
      setIsSaving(false)
    }
  }

  const columns: TableColumn<AssessmentScore>[] = [
    {
      key: 'student',
      header: 'Student',
      render: (score) => (
        <div>
          <p className="font-medium text-ink">
            {score.enrollment.student.name ?? 'Student unavailable'}
          </p>
          <p className="mt-1 text-xs text-muted">
            {score.enrollment.student.email ?? '—'}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Enrollment',
      render: (score) => (
        <Badge
          variant={
            score.enrollment.status === 'enrolled'
              ? 'success'
              : score.enrollment.status === 'completed'
                ? 'info'
                : 'neutral'
          }
        >
          {score.enrollment.status ?? 'Unknown'}
        </Badge>
      ),
    },
    {
      key: 'score',
      header: 'Score',
      className: 'whitespace-nowrap tabular-nums',
      render: (score) =>
        `${score.score} / ${score.assessment.max_score ?? '—'}`,
    },
    {
      key: 'remarks',
      header: 'Remarks',
      render: (score) => score.remarks ?? '—',
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (score) => (
        <Button
          size="sm"
          type="button"
          variant="ghost"
          onClick={() => openEditForm(score)}
        >
          Edit
        </Button>
      ),
    },
  ]

  if (assessmentId === null) {
    return (
      <ErrorState
        description="A valid assessment identifier is required."
        title="Assessment could not be loaded"
      />
    )
  }

  if (assessment.isLoading) {
    return (
      <Card className="p-5">
        <TableSkeleton columns={2} rows={3} />
      </Card>
    )
  }

  if (assessment.error) {
    return (
      <Card className="p-5">
        <ErrorState
          description={assessment.error}
          onRetry={assessment.retry}
          title="Assessment could not be loaded"
        />
      </Card>
    )
  }

  if (!assessment.data) {
    return null
  }

  const offering = assessment.data.course_offering
  const offeringDescription = [
    offering.course.title,
    offering.course.code,
    offering.class_group.name,
    offering.academic_year,
    offering.term,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <>
      <PageHeader
        eyebrow="Assessments"
        title={`${assessment.data.title} scores`}
        description={offeringDescription}
        actions={
          <Link
            className="inline-flex min-h-10 items-center rounded-control border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas"
            to={`/assessments?course_offering_id=${offering.id ?? ''}`}
          >
            Back to assessments
          </Link>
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

      <Card className="mb-5 flex flex-wrap items-end justify-between gap-4 p-4 sm:p-5">
        <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
          <div>
            <p className="text-xs text-muted">Maximum score</p>
            <p className="mt-1 font-medium text-ink">
              {assessment.data.max_score}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted">Weight</p>
            <p className="mt-1 font-medium text-ink">
              {assessment.data.weight}%
            </p>
          </div>
          {assessment.data.description && (
            <p className="col-span-2 text-muted">
              {assessment.data.description}
            </p>
          )}
        </div>
        <Button
          disabled={courseOfferingId === null}
          type="button"
          onClick={openCreateForm}
        >
          Add score
        </Button>
      </Card>

      {scoreForm && (
        <Card className="mb-5 p-4 sm:p-5">
          <form
            aria-busy={isSaving}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            key={scoreForm === 'create' ? 'create-score' : `edit-${scoreForm.id}`}
            onSubmit={handleSubmit}
          >
            <h2 className="text-lg font-semibold text-ink sm:col-span-2">
              {scoreForm === 'create' ? 'Add assessment score' : 'Edit score'}
            </h2>
            {scoreForm === 'create' ? (
              <>
                <div className="sm:col-span-2">
                  <FormField
                    htmlFor="score-student-search"
                    label="Find enrolled student"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <Input
                        id="score-student-search"
                        placeholder="Search by name or email"
                        value={enrollmentSearchInput}
                        onChange={(event) =>
                          setEnrollmentSearchInput(event.currentTarget.value)
                        }
                      />
                      <Button
                        disabled={roster.isLoading}
                        type="button"
                        variant="secondary"
                        onClick={() => {
                          setEnrollmentPage(1)
                          setEnrollmentSearch(enrollmentSearchInput.trim())
                        }}
                      >
                        Search
                      </Button>
                    </div>
                  </FormField>
                </div>
                {roster.error && (
                  <Alert
                    className="sm:col-span-2"
                    tone="error"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span>{roster.error}</span>
                      <Button
                        size="sm"
                        type="button"
                        variant="secondary"
                        onClick={roster.retry}
                      >
                        Retry students
                      </Button>
                    </div>
                  </Alert>
                )}
                <div className="sm:col-span-2">
                  <FormField
                    error={fieldErrors.enrollment_id?.join(' ')}
                    htmlFor="score-enrollment"
                    label="Enrolled student"
                  >
                    <Select
                      disabled={roster.isLoading || Boolean(roster.error)}
                      id="score-enrollment"
                      invalid={Boolean(fieldErrors.enrollment_id)}
                      name="enrollment_id"
                      required
                    >
                      <option value="">
                        {roster.isLoading
                          ? 'Loading enrollments…'
                          : 'Select an enrolled student'}
                      </option>
                      {eligibleEnrollments.map((enrollment) => (
                        <option key={enrollment.id} value={enrollment.id}>
                          {enrollment.student.name} ({enrollment.student.email})
                          {' — '}
                          {enrollment.status}
                        </option>
                      ))}
                    </Select>
                    {!roster.isLoading &&
                      !roster.error &&
                      eligibleEnrollments.length === 0 && (
                        <p className="mt-1.5 text-xs text-muted">
                          No eligible enrollments are available on this page.
                        </p>
                      )}
                  </FormField>
                  {roster.data && (
                    <Pagination
                      currentPage={roster.data.pagination.current_page}
                      label="Enrollment search pagination"
                      lastPage={roster.data.pagination.last_page}
                      onPageChange={setEnrollmentPage}
                      perPage={roster.data.pagination.per_page}
                      total={roster.data.pagination.total}
                    />
                  )}
                </div>
              </>
            ) : (
              <div className="sm:col-span-2">
                <p className="text-sm text-muted">
                  {scoreForm.enrollment.student.name ?? 'Student unavailable'}
                  {scoreForm.enrollment.status
                    ? ` · ${scoreForm.enrollment.status}`
                    : ''}
                </p>
              </div>
            )}
            <FormField
              error={fieldErrors.score?.join(' ')}
              helperText={`Score must be between 0 and ${assessment.data.max_score}.`}
              htmlFor="assessment-score-value"
              label="Score"
            >
              <Input
                defaultValue={scoreForm === 'create' ? '' : scoreForm.score}
                id="assessment-score-value"
                invalid={Boolean(fieldErrors.score)}
                max={assessment.data.max_score}
                min="0"
                name="score"
                required
                step="0.01"
                type="number"
              />
            </FormField>
            <FormField
              error={fieldErrors.remarks?.join(' ')}
              htmlFor="assessment-score-remarks"
              label="Remarks"
            >
              <textarea
                className="min-h-24 w-full rounded-control border border-line bg-surface px-3 py-2 text-sm text-ink focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:outline-none"
                defaultValue={scoreForm === 'create' ? '' : scoreForm.remarks ?? ''}
                id="assessment-score-remarks"
                name="remarks"
              />
            </FormField>
            <div className="flex flex-wrap gap-2 sm:col-span-2">
              <Button
                disabled={
                  isSaving ||
                  (scoreForm === 'create' &&
                    (roster.isLoading || Boolean(roster.error)))
                }
                loading={isSaving}
                type="submit"
              >
                {scoreForm === 'create' ? 'Save score' : 'Update score'}
              </Button>
              <Button
                disabled={isSaving}
                type="button"
                variant="secondary"
                onClick={closeScoreForm}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card className="overflow-hidden">
        {scores.isLoading ? (
          <TableSkeleton columns={5} rows={5} />
        ) : scores.error ? (
          <div className="p-5">
            <ErrorState
              description={scores.error}
              onRetry={scores.retry}
              title="Assessment scores could not be loaded"
            />
          </div>
        ) : scores.data?.data.length === 0 ? (
          <EmptyState
            title="No scores recorded"
            description="Add a score for an enrolled student in this course offering."
          />
        ) : scores.data ? (
          <>
            <DataTable
              caption="Assessment scores"
              columns={columns}
              getRowKey={(score) => score.id}
              rows={scores.data.data}
            />
            <div className="border-t border-line">
              <Pagination
                currentPage={scores.data.pagination.current_page}
                label="Assessment score pagination"
                lastPage={scores.data.pagination.last_page}
                onPageChange={setPage}
                perPage={scores.data.pagination.per_page}
                total={scores.data.pagination.total}
              />
            </div>
            <div className="flex justify-end border-t border-line p-4">
              <div className="w-28">
                <FormField
                  htmlFor="assessment-scores-per-page"
                  label="Per page"
                >
                  <Select
                    id="assessment-scores-per-page"
                    value={String(perPage)}
                    onChange={(event) => {
                      setPerPage(Number(event.currentTarget.value))
                      setPage(1)
                    }}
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
