import { useSearchParams, useParams, Link } from 'react-router'
import { Badge } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
import { EmptyState, ErrorState } from '../../../components/ui/Feedback'
import { FormField } from '../../../components/ui/FormField'
import { PageHeader } from '../../../components/ui/PageHeader'
import { Pagination } from '../../../components/ui/Pagination'
import { Select } from '../../../components/ui/Select'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import { useGrade, useGrades } from '../hooks/useGrades'
import type { FinalGrade } from '../types'

function readPositiveInteger(value: string | null, fallback: number): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

function routeId(value: string | undefined): number | null {
  if (!value) {
    return null
  }

  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
}

function GradeCompleteness({ grade }: { grade: FinalGrade }) {
  return (
    <div className="space-y-1">
      <Badge variant={grade.is_complete ? 'success' : 'warning'}>
        {grade.is_complete ? 'Complete' : 'Incomplete'}
      </Badge>
      {!grade.is_complete && grade.missing_assessment_ids.length > 0 && (
        <p className="text-xs text-muted">
          Missing:{' '}
          {grade.missing_assessment_ids.map((id) => `#${id}`).join(', ')}
        </p>
      )}
    </div>
  )
}

function gradeDetailPath(grade: FinalGrade): string {
  return `/students/${grade.student.id}/course-offerings/${grade.course_offering.id}/grades`
}

export function GradesPage({
  scope,
}: {
  scope: 'student' | 'courseOffering'
}) {
  const params = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const recordId = routeId(
    scope === 'student' ? params.studentId : params.courseOfferingId,
  )
  const page = readPositiveInteger(searchParams.get('page'), 1)
  const perPage = Math.min(
    readPositiveInteger(searchParams.get('per_page'), 10),
    100,
  )
  const grades = useGrades(scope, recordId, { page, perPage })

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

  if (recordId === null) {
    return (
      <ErrorState
        description="The requested grade record identifier is invalid."
        title="Grades could not be loaded"
      />
    )
  }

  const columns: TableColumn<FinalGrade>[] =
    scope === 'student'
      ? [
          {
            key: 'course_offering',
            header: 'Course offering',
            render: (grade) => (
              <div>
                <p className="font-medium text-ink">
                  {grade.course_offering.course.title} (
                  {grade.course_offering.course.code})
                </p>
                <p className="mt-1 text-xs text-muted">
                  {grade.course_offering.class_group.name} ·{' '}
                  {grade.course_offering.academic_year}
                  {grade.course_offering.term
                    ? ` · ${grade.course_offering.term}`
                    : ''}
                </p>
              </div>
            ),
          },
          {
            key: 'enrollment_status',
            header: 'Enrollment',
            render: (grade) => (
              <Badge
                variant={
                  grade.enrollment_status === 'dropped'
                    ? 'neutral'
                    : grade.enrollment_status === 'completed'
                      ? 'info'
                      : 'success'
                }
              >
                {grade.enrollment_status}
              </Badge>
            ),
          },
          {
            key: 'final_grade',
            header: 'Final grade',
            className: 'whitespace-nowrap tabular-nums',
            render: (grade) => grade.final_grade ?? '—',
          },
          {
            key: 'completeness',
            header: 'Assessment status',
            render: (grade) => <GradeCompleteness grade={grade} />,
          },
          {
            key: 'details',
            header: 'Details',
            render: (grade) => (
              <Link
                className="font-medium text-primary hover:underline"
                to={gradeDetailPath(grade)}
              >
                View
              </Link>
            ),
          },
        ]
      : [
          {
            key: 'student',
            header: 'Student',
            render: (grade) => (
              <div>
                <p className="font-medium text-ink">{grade.student.name}</p>
                <p className="mt-1 text-xs text-muted">
                  {grade.student.email}
                </p>
              </div>
            ),
          },
          {
            key: 'enrollment_status',
            header: 'Enrollment',
            render: (grade) => (
              <Badge
                variant={
                  grade.enrollment_status === 'dropped'
                    ? 'neutral'
                    : grade.enrollment_status === 'completed'
                      ? 'info'
                      : 'success'
                }
              >
                {grade.enrollment_status}
              </Badge>
            ),
          },
          {
            key: 'final_grade',
            header: 'Final grade',
            className: 'whitespace-nowrap tabular-nums',
            render: (grade) => grade.final_grade ?? '—',
          },
          {
            key: 'completeness',
            header: 'Assessment status',
            render: (grade) => <GradeCompleteness grade={grade} />,
          },
          {
            key: 'details',
            header: 'Details',
            render: (grade) => (
              <Link
                className="font-medium text-primary hover:underline"
                to={gradeDetailPath(grade)}
              >
                View
              </Link>
            ),
          },
        ]

  return (
    <>
      <PageHeader
        eyebrow="Grades"
        title={
          scope === 'student'
            ? `Grades for student #${recordId}`
            : 'Course offering grades'
        }
        description={
          scope === 'student'
            ? 'Final grade data returned for this student’s enrollments.'
            : `Final grade data for course offering #${recordId}.`
        }
        actions={
          scope === 'student' ? (
            <Link
              className="inline-flex min-h-10 items-center rounded-control border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas"
              to={`/students/${recordId}`}
            >
              Back to student
            </Link>
          ) : (
            <Link
              className="inline-flex min-h-10 items-center rounded-control border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas"
              to="/course-offerings"
            >
              Back to course offerings
            </Link>
          )
        }
      />

      <Card className="overflow-hidden">
        {grades.isLoading ? (
          <TableSkeleton columns={5} rows={5} />
        ) : grades.error ? (
          <div className="p-5">
            <ErrorState
              description={grades.error}
              onRetry={grades.retry}
              title="Grades could not be loaded"
            />
          </div>
        ) : grades.data?.data.length === 0 ? (
          <EmptyState
            title="No grades available"
            description="There are no enrollment grade records to display."
          />
        ) : grades.data ? (
          <>
            <DataTable
              caption="Final grades"
              columns={columns}
              getRowKey={(grade) =>
                `${grade.student.id}-${grade.course_offering.id}`
              }
              rows={grades.data.data}
            />
            <div className="border-t border-line">
              <Pagination
                currentPage={grades.data.pagination.current_page}
                label="Grade pagination"
                lastPage={grades.data.pagination.last_page}
                onPageChange={(nextPage) =>
                  updateQuery({ page: String(nextPage) })
                }
                perPage={grades.data.pagination.per_page}
                total={grades.data.pagination.total}
              />
            </div>
            <div className="flex justify-end border-t border-line p-4">
              <div className="w-28">
                <FormField htmlFor="grades-per-page" label="Per page">
                  <Select
                    id="grades-per-page"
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

export function GradeDetailPage() {
  const params = useParams()
  const studentId = routeId(params.studentId)
  const courseOfferingId = routeId(params.courseOfferingId)
  const grade = useGrade(studentId, courseOfferingId)

  if (studentId === null || courseOfferingId === null) {
    return (
      <ErrorState
        description="A valid student and course offering are required."
        title="Final grade could not be loaded"
      />
    )
  }

  if (grade.isLoading) {
    return (
      <Card className="p-5">
        <TableSkeleton columns={2} rows={4} />
      </Card>
    )
  }

  if (grade.error) {
    return (
      <>
        <PageHeader
          eyebrow="Grades"
          title="Final grade"
          actions={
            <Link
              className="inline-flex min-h-10 items-center rounded-control border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas"
              to={`/students/${studentId}/grades`}
            >
              Back to student grades
            </Link>
          }
        />
        <Card className="p-5">
          <ErrorState
            description={grade.error}
            onRetry={grade.retry}
            title="Final grade could not be loaded"
          />
        </Card>
      </>
    )
  }

  if (!grade.data) {
    return null
  }

  const result = grade.data

  return (
    <>
      <PageHeader
        eyebrow="Grades"
        title="Final grade"
        description={`${result.student.name} · ${result.course_offering.course.title} (${result.course_offering.course.code})`}
        actions={
          <Link
            className="inline-flex min-h-10 items-center rounded-control border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas"
            to={`/students/${studentId}/grades`}
          >
            Back to student grades
          </Link>
        }
      />
      <Card className="p-5 sm:p-6">
        <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">
              Student
            </dt>
            <dd className="mt-1 text-sm text-ink">
              {result.student.name} · {result.student.email}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">
              Enrollment status
            </dt>
            <dd className="mt-1 text-sm capitalize text-ink">
              {result.enrollment_status}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">
              Course offering
            </dt>
            <dd className="mt-1 text-sm text-ink">
              {result.course_offering.course.title} (
              {result.course_offering.course.code}) ·{' '}
              {result.course_offering.class_group.name}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">
              Academic period
            </dt>
            <dd className="mt-1 text-sm text-ink">
              {result.course_offering.academic_year}
              {result.course_offering.term
                ? ` · ${result.course_offering.term}`
                : ''}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">
              Final grade
            </dt>
            <dd className="mt-1 text-lg font-semibold tabular-nums text-ink">
              {result.final_grade ?? '—'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">
              Assessment completion
            </dt>
            <dd className="mt-1">
              <GradeCompleteness grade={result} />
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">
              Total assessment weight
            </dt>
            <dd className="mt-1 text-sm text-ink">
              {result.total_weight}%
            </dd>
          </div>
        </dl>
      </Card>
    </>
  )
}
