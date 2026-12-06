import { type FormEvent, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
import { Alert, EmptyState, ErrorState, LoadingState } from '../../../components/ui/Feedback'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { PageHeader } from '../../../components/ui/PageHeader'
import { Pagination } from '../../../components/ui/Pagination'
import { Select } from '../../../components/ui/Select'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import { useAuth } from '../../auth/useAuth'
import { useCourseOfferingEnrollments } from '../../enrollments/hooks/useEnrollments'
import type { CourseOfferingEnrollmentQuery } from '../../enrollments/types'
import { batchSaveAssessmentScores } from '../assessments-api'
import { useAllAssessmentScores, useAssessment } from '../hooks/useAssessments'
import type {
  AssessmentScore,
  AssessmentScoreBatchError,
  AssessmentScoreBatchItemInput,
} from '../types'
import type { CourseOfferingEnrollment } from '../../enrollments/types'

interface GradebookRow {
  enrollment: CourseOfferingEnrollment
  score: string
  remarks: string | null
  hasExistingScore: boolean
  isDirty: boolean
  error?: string
  saving?: boolean
}

function readPositiveInteger(value: string | undefined, fallback: number): number {
  const parsed = Number(value)
  if (Number.isInteger(parsed) && parsed > 0) {
    return parsed
  }
  return fallback
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error) {
    return error.message
  }
  return fallback
}

export function AssessmentScoresPage() {
  const { user } = useAuth()
  const canManageScores =
    user !== null && (user.role === 'admin' || user.role === 'teacher')
  const { assessmentId: routeAssessmentId } = useParams()
  const assessmentId = readPositiveInteger(routeAssessmentId, 0) || null

  const [enrollmentPage, setEnrollmentPage] = useState(1)
  const [enrollmentPerPage, setEnrollmentPerPage] = useState(25)
  const [enrollmentSearchInput, setEnrollmentSearchInput] = useState('')
  const [enrollmentSearch, setEnrollmentSearch] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [saveErrors, setSaveErrors] = useState<AssessmentScoreBatchError[]>([])
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const assessment = useAssessment(assessmentId)
  const allScores = useAllAssessmentScores(assessmentId)

  const courseOfferingId = assessment.data?.course_offering?.id ?? null
  const isAutomaticAssessment =
    Boolean(assessment.data?.is_automatic) ||
    assessment.data?.type === 'attendance'

  const rosterQuery: CourseOfferingEnrollmentQuery | null =
    courseOfferingId !== null
      ? {
          courseOfferingId,
          search: enrollmentSearch,
          status: '',
          page: enrollmentPage,
          perPage: enrollmentPerPage,
        }
      : null

  const roster = useCourseOfferingEnrollments(rosterQuery)

  const existingScoresMap = useMemo(() => {
    const map = new Map<number, AssessmentScore>()
    for (const score of allScores.data ?? []) {
      if (score.enrollment?.id !== null) {
        map.set(score.enrollment.id, score)
      }
    }
    return map
  }, [allScores.data])

  const gradebookRows = useMemo((): GradebookRow[] => {
    return (roster.data?.data ?? []).map((enrollment) => {
      const existing = existingScoresMap.get(enrollment.id)
      return {
        enrollment,
        score: existing?.score ?? '',
        remarks: existing?.remarks ?? null,
        hasExistingScore: existing !== undefined,
        isDirty: false,
        saving: false,
      }
    })
  }, [roster.data?.data, existingScoresMap])

  const [rows, setRows] = useState<GradebookRow[]>(gradebookRows)

  useEffect(() => {
    setRows(gradebookRows)
  }, [gradebookRows])

  function handleScoreChange(
    enrollmentId: number,
    field: 'score' | 'remarks',
    value: string,
  ): void {
    setRows((prev) =>
      prev.map((row) => {
        if (row.enrollment.id !== enrollmentId) {
          return row
        }
        if (field === 'score') {
          return { ...row, score: value, isDirty: true, error: undefined }
        }
        return { ...row, remarks: value, isDirty: true, error: undefined }
      }),
    )
  }

  function validateScore(score: string, maxScore: string): string | undefined {
    if (score.trim() === '') {
      return 'Score is required.'
    }
    const numericScore = Number(score)
    if (isNaN(numericScore)) {
      return 'Score must be a number.'
    }
    if (numericScore < 0) {
      return 'Score cannot be negative.'
    }
    const max = Number(maxScore)
    if (numericScore > max) {
      return 'Score cannot exceed the maximum score.'
    }
    return undefined
  }

  async function handleSaveAll(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (assessmentId === null || isSaving || isAutomaticAssessment) {
      return
    }
    if (assessment.data === null) {
      return
    }

    const maxScore = assessment.data.max_score
    const validationErrors: AssessmentScoreBatchError[] = []
    const items: AssessmentScoreBatchItemInput[] = []

    for (const row of rows) {
      if (row.isDirty === false) {
        continue
      }
      const error = validateScore(row.score, maxScore)
      if (error !== undefined) {
        validationErrors.push({
          enrollment_id: row.enrollment.id,
          message: error,
        })
      }
      items.push({
        enrollment_id: row.enrollment.id,
        score: row.score,
        remarks: row.remarks?.trim() || null,
      })
    }

    if (validationErrors.length > 0) {
      setRows((prev) =>
        prev.map((row) => {
          const err = validationErrors.find(
            (e) => e.enrollment_id === row.enrollment.id,
          )
          if (err === undefined) {
            return row
          }
          return { ...row, error: err.message }
        }),
      )
      setSaveErrors(validationErrors)
      return
    }

    if (items.length === 0) {
      setSuccessMessage('No changes to save.')
      return
    }

    setIsSaving(true)
    setSaveErrors([])
    setSuccessMessage(null)
    setRows((prev) =>
      prev.map((row) => {
        if (row.isDirty === true) {
          return { ...row, saving: true, error: undefined }
        }
        return row
      }),
    )

    try {
      const result = await batchSaveAssessmentScores(assessmentId, items)

      if (result.errors.length > 0) {
        setRows((prev) =>
          prev.map((row) => {
            const err = result.errors.find(
              (e) => e.enrollment_id === row.enrollment.id,
            )
            if (err !== undefined) {
              return { ...row, saving: false, error: err.message }
            }
            return { ...row, saving: false, isDirty: false }
          }),
        )
        setSaveErrors(result.errors)
      } else {
        setRows((prev) =>
          prev.map((row) => {
            const created = result.created.find(
              (s) => s.enrollment?.id === row.enrollment.id,
            )
            const updated = result.updated.find(
              (s) => s.enrollment?.id === row.enrollment.id,
            )
            const saved = created ?? updated
            if (row.isDirty === false) {
              return { ...row, saving: false }
            }
            return {
              ...row,
              saving: false,
              isDirty: false,
              hasExistingScore: true,
              score: saved?.score ?? row.score,
              remarks: saved?.remarks ?? row.remarks,
            }
          }),
        )
        allScores.retry()
        setSuccessMessage('All scores saved successfully.')
      }
    } catch (error) {
      const message = getErrorMessage(error, 'Failed to save scores.')
      setRows((prev) =>
        prev.map((row) => {
          const submitted = items.some(
            (item) => item.enrollment_id === row.enrollment.id,
          )
          if (submitted) {
            return { ...row, saving: false, isDirty: false, error: message }
          }
          return row
        }),
      )
      setSaveErrors([{ enrollment_id: 0, message }])
    } finally {
      setIsSaving(false)
    }
  }

  function handleSearch(): void {
    setEnrollmentSearch(enrollmentSearchInput.trim())
    setEnrollmentPage(1)
  }

  function handlePageChange(page: number): void {
    setEnrollmentPage(page)
  }

  function handlePerPageChange(
    event: React.ChangeEvent<HTMLSelectElement>,
  ): void {
    setEnrollmentPerPage(Number(event.currentTarget.value))
    setEnrollmentPage(1)
  }

  const enrollmentTotal = roster.data?.pagination.total ?? 0
  const enrollmentCurrentPage = roster.data?.pagination.current_page ?? 1
  const enrollmentLastPage = roster.data?.pagination.last_page ?? 1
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
        <TableSkeleton columns={6} rows={5} />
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

  if (assessment.data === null) {
    return null
  }

  const offering = assessment.data.course_offering
  const offeringDescription = [
    offering.course?.title,
    offering.course?.code,
    offering.class_group?.name,
    offering.academic_year,
    offering.term,
  ]
    .filter((part) => Boolean(part))
    .join(' · ')

  const maxScore = assessment.data.max_score

  const columns: TableColumn<GradebookRow>[] = [
    {
      key: 'student',
      header: 'Student',
      render: (row) => (
        <div>
          <p className="font-medium text-ink">
            {row.enrollment.student.name ?? 'Student unavailable'}
          </p>
          <p className="mt-1 text-xs text-muted">
            {row.enrollment.student.email ?? '—'}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      className: 'whitespace-nowrap',
      render: (row) => (
        <Badge
          variant={
            row.enrollment.status === 'enrolled'
              ? 'success'
              : row.enrollment.status === 'completed'
                ? 'info'
                : 'neutral'
          }
        >
          {row.enrollment.status ?? 'Unknown'}
        </Badge>
      ),
    },
    {
      key: 'score',
      header: `Score (max ${maxScore})`,
      className: 'whitespace-nowrap tabular-nums',
      render: (row) => (
        <Input
          type="number"
          step="0.01"
          min="0"
          max={maxScore}
          value={row.score}
          onChange={(e) =>
            handleScoreChange(row.enrollment.id, 'score', e.currentTarget.value)
          }
          disabled={
            canManageScores === false ||
            isAutomaticAssessment ||
            Boolean(row.saving)
          }
          className={
            row.error
              ? 'border-danger-600 focus-visible:border-danger-600 focus-visible:ring-danger-100'
              : row.isDirty
                ? 'border-brand-600 focus-visible:border-brand-600 focus-visible:ring-brand-100'
                : ''
          }
          aria-invalid={row.error !== undefined}
          aria-describedby={
            row.error !== undefined
              ? `score-error-${row.enrollment.id}`
              : undefined
          }
        />
      ),
    },
    {
      key: 'remarks',
      header: 'Remarks',
      render: (row) => (
        <Input
          type="text"
          value={row.remarks ?? ''}
          onChange={(e) =>
            handleScoreChange(
              row.enrollment.id,
              'remarks',
              e.currentTarget.value,
            )
          }
          disabled={
            canManageScores === false ||
            isAutomaticAssessment ||
            Boolean(row.saving)
          }
          className={
            row.isDirty
              ? 'border-brand-600 focus-visible:border-brand-600 focus-visible:ring-brand-100'
              : ''
          }
          placeholder="Optional"
        />
      ),
    },
    {
      key: 'saved',
      header: canManageScores ? 'Status' : '',
      className: 'whitespace-nowrap',
      render: (row) => {
        if (canManageScores === false) {
          return null
        }
        if (row.saving === true) {
          return (
            <span className="inline-flex items-center gap-1.5 text-xs text-brand-600">
              <span
                className="size-3 animate-spin rounded-full border-2 border-current border-r-transparent"
                aria-hidden="true"
              />
              Saving
            </span>
          )
        }
        if (row.error !== undefined) {
          return (
            <span
              id={`score-error-${row.enrollment.id}`}
              className="inline-flex items-center gap-1.5 text-xs text-danger-600"
              role="alert"
            >
              <span
                className="size-1.5 rounded-full bg-danger-600"
                aria-hidden="true"
              />
              {row.error}
            </span>
          )
        }
        if (row.isDirty) {
          return (
            <span className="inline-flex items-center gap-1.5 text-xs text-brand-600">
              <span className="size-1.5 rounded-full bg-brand-600" aria-hidden="true" />
              Unsaved
            </span>
          )
        }
        if (row.hasExistingScore) {
          return (
            <span className="inline-flex items-center gap-1.5 text-xs text-success-600">
              <span className="size-1.5 rounded-full bg-success-600" aria-hidden="true" />
              Saved
            </span>
          )
        }
        return (
          <span className="inline-flex items-center gap-1.5 text-xs text-muted">
            <span className="size-1.5 rounded-full bg-muted" aria-hidden="true" />
            No score
          </span>
        )
      },
    },
  ]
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

      {successMessage !== null && (
        <Alert className="mb-4" tone="success">
          {successMessage}
        </Alert>
      )}

      {saveErrors.length > 0 && (
        <Alert className="mb-4" tone="error">
          <ul className="list-disc list-inside text-sm space-y-1">
            {saveErrors.map((err, index) => (
              <li key={index}>
                {err.enrollment_id > 0
                  ? `Student #${err.enrollment_id}: ${err.message}`
                  : err.message}
              </li>
            ))}
          </ul>
        </Alert>
      )}

      <Card className="mb-5 flex flex-wrap items-end justify-between gap-4 p-4 sm:p-5">
        <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
          <div>
            <p className="text-xs text-muted">Maximum score</p>
            <p className="mt-1 font-medium text-ink">{maxScore}</p>
          </div>
          <div>
            <p className="text-xs text-muted">Weight</p>
            <p className="mt-1 font-medium text-ink">{assessment.data.weight}%</p>
          </div>
          {assessment.data.description !== null && (
            <p className="col-span-2 text-muted">{assessment.data.description}</p>
          )}
        </div>
        {isAutomaticAssessment ? (
          <span className="text-xs text-muted">
            Automatic attendance assessment — scores are calculated from attendance records.
          </span>
        ) : null}
      </Card>

      {isAutomaticAssessment ? (
        <Alert className="mb-4" tone="info">
          Scores for automatic attendance assessments are calculated dynamically from daily
          attendance records and cannot be added or edited manually.
        </Alert>
      ) : (
        <Card className="mb-5 overflow-hidden">
          <form onSubmit={handleSaveAll}>
            <div className="overflow-x-auto">
              {rows.length === 0 && roster.isLoading === false ? (
                <EmptyState
                  title="No enrolled students"
                  description="No students are currently enrolled in this course offering."
                />
              ) : roster.isLoading ? (
                <TableSkeleton columns={6} rows={5} />
              ) : (
                <DataTable
                  caption="Gradebook — enter or edit scores"
                  columns={columns}
                  getRowKey={(row) => row.enrollment.id}
                  rows={rows}
                  emptyTitle="No enrolled students"
                  emptyDescription="No students are currently enrolled in this course offering."
                />
              )}
            </div>

            <div className="border-t border-line p-4 flex flex-wrap items-center justify-between gap-4">
              <FormField htmlFor="enrollment-search" label="Search">
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input
                    id="enrollment-search"
                    placeholder="Search by name or email"
                    value={enrollmentSearchInput}
                    onChange={(e) =>
                      setEnrollmentSearchInput(e.currentTarget.value)
                    }
                    className="w-full sm:w-64"
                  />
                  <Button
                    disabled={roster.isLoading}
                    type="button"
                    variant="secondary"
                    onClick={handleSearch}
                  >
                    Search
                  </Button>
                </div>
              </FormField>

              <div className="flex items-center gap-4">
                <Pagination
                  currentPage={enrollmentCurrentPage}
                  lastPage={enrollmentLastPage}
                  total={enrollmentTotal}
                  perPage={enrollmentPerPage}
                  onPageChange={handlePageChange}
                  label="Gradebook roster pagination"
                />
                <div className="w-28">
                  <FormField htmlFor="gradebook-per-page" label="Per page">
                    <Select
                      id="gradebook-per-page"
                      value={String(enrollmentPerPage)}
                      onChange={handlePerPageChange}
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
            </div>

            <div className="border-t border-line p-4 flex justify-end">
              <Button
                disabled={isSaving || canManageScores === false}
                loading={isSaving}
                type="submit"
              >
                Save All
              </Button>
            </div>
          </form>
        </Card>
      )}

      {allScores.isLoading && roster.isLoading === false && (
        <div className="py-6">
          <LoadingState label="Loading existing scores…" />
        </div>
      )}
    </>
  )
}