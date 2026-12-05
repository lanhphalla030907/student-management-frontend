import { useState } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
import {
  Alert,
  EmptyState,
  ErrorState,
} from '../../../components/ui/Feedback'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import {
  buildUpdateAcademicProfileInput,
  formatAcademicDate,
  getAcademicFieldValue,
  getAcademicProfileFormValues,
  getAcademicProfileLoadErrorCopy,
  getEnrollmentStatusLabel,
  hasCurrentEnrollments,
} from '../academic-profile-utils'
import { updateStudentAcademicProfile } from '../academic-profiles-api'
import { useStudentAcademicProfile } from '../hooks/useStudentAcademicProfile'
import type { StudentAcademicProfileData, StudentAcademicProfileCurrentEnrollment } from '../types'
import { StudentAcademicProfileForm } from './StudentAcademicProfileForm'

interface StudentAcademicProfileSectionProps {
  studentId: number
  canManage: boolean
}

interface FeedbackMessage {
  tone: 'success' | 'warning' | 'error'
  message: string
}

export function StudentAcademicProfileSection({
  studentId,
  canManage,
}: StudentAcademicProfileSectionProps) {
  const { data, errorKind, errorMessage, isLoading, retry } =
    useStudentAcademicProfile({ studentId, enabled: true })
  const [dialog, setDialog] = useState<StudentAcademicProfileData | null>(null)
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null)

  const errorCopy = errorKind ? getAcademicProfileLoadErrorCopy(errorKind) : null

  async function handleSaved(message: string): Promise<void> {
    setFeedback({ tone: 'success', message })
    setDialog(null)
    retry()
  }

  function handleCancel(): void {
    setDialog(null)
    setFeedback(null)
  }

  function openEditDialog(profile: StudentAcademicProfileData): void {
    setFeedback(null)
    setDialog(profile)
  }

  // --- Render sections ---

  if (!data) {
    if (isLoading) {
      return (
        <Card className="mt-5 overflow-hidden">
          <TableSkeleton columns={3} rows={3} />
        </Card>
      )
    }

    if (errorKind && errorCopy) {
      return (
        <Card className="mt-5 overflow-hidden">
          <div className="p-5">
            <ErrorState
              description={errorMessage ?? errorCopy.description}
              onRetry={retry}
              title={errorCopy.title}
            />
          </div>
        </Card>
      )
    }

    return null
  }

  const columns: TableColumn<StudentAcademicProfileCurrentEnrollment>[] = [
    {
      key: 'course',
      header: 'Course',
      render: (enrollment) => (
        <div className="min-w-0">
          <p className="font-semibold text-ink">
            {enrollment.course_offering.course?.title ?? 'Unknown Course'}
          </p>
          <p className="mt-1 text-xs text-muted">
            {enrollment.course_offering.course?.code ?? ''}
          </p>
        </div>
      ),
    },
    {
      key: 'class',
      header: 'Class',
      render: (enrollment) => (
        <div className="min-w-0">
          <p className="font-semibold text-ink">
            {enrollment.course_offering.class_group?.name ?? 'Unknown Class'}
          </p>
          <p className="mt-1 text-xs text-muted">
            {enrollment.course_offering.class_group?.code ?? ''}
          </p>
        </div>
      ),
    },
    {
      key: 'term',
      header: 'Term',
      render: (enrollment) => (
        <p className="text-muted">
          {enrollment.course_offering.term?.name ?? 'N/A'}
        </p>
      ),
    },
    {
      key: 'academicYear',
      header: 'Academic Year',
      render: (enrollment) => (
        <p className="text-muted">
          {enrollment.course_offering.academic_year?.name ?? 'N/A'}
        </p>
      ),
    },
    {
      key: 'enrollmentDate',
      header: 'Enrollment Date',
      render: (enrollment) => (
        <p className="text-muted">{formatAcademicDate(enrollment.enrollment_date)}</p>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (enrollment) => (
        <Badge
          dot={false}
          variant={enrollment.status === 'enrolled' ? 'success' : 'neutral'}
        >
          {getEnrollmentStatusLabel(enrollment.status)}
        </Badge>
      ),
    },
  ]

  return (
    <>
      <Card
        aria-label="Academic information"
        className="mt-5 overflow-hidden"
      >
        <div className="flex flex-col gap-4 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h2 className="text-lg font-semibold text-ink">
              Academic information
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted">
              Admission details, current academic year, class assignments, and enrollments.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {data.current_classes.length > 0 && (
              <Badge dot={false} variant="neutral">
                {data.current_classes.length} {' '}
                {data.current_classes.length === 1 ? 'class' : 'classes'}
              </Badge>
            )}
            {hasCurrentEnrollments(data) && (
              <Badge dot={false} variant="info">
                {data.current_enrollments.length} {' '}
                {data.current_enrollments.length === 1 ? 'enrollment' : 'enrollments'}
              </Badge>
            )}
            {canManage && (
              <Button type="button" onClick={() => openEditDialog(data)}>
                Edit academic profile
              </Button>
            )}
          </div>
        </div>

        {feedback && (
          <div className="px-5 pt-4 sm:px-6">
            <Alert tone={feedback.tone}>{feedback.message}</Alert>
          </div>
        )}

        <div className="p-5 sm:p-6">
          <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                Admission Number
              </dt>
              <dd className="mt-1 break-words text-sm text-ink">
                {getAcademicFieldValue(data.admission_number)}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                Admission Date
              </dt>
              <dd className="mt-1 break-words text-sm text-ink">
                {formatAcademicDate(data.admission_date)}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                Student Type
              </dt>
              <dd className="mt-1 break-words text-sm text-ink">
                {getAcademicFieldValue(data.student_type, 'Not provided')}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                Graduation Date
              </dt>
              <dd className="mt-1 break-words text-sm text-ink">
                {formatAcademicDate(data.graduation_date)}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                Current Academic Year
              </dt>
              <dd className="mt-1 break-words text-sm text-ink">
                {getAcademicFieldValue(data.current_academic_year?.name, 'Not available')}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                Current Grade/Class
              </dt>
              <dd className="mt-1 break-words text-sm text-ink">
                {data.current_classes.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {data.current_classes.map((cls) => (
                      <Badge key={cls.id ?? Math.random()} dot={false} variant="info">
                        {cls.name ?? cls.code ?? 'Unknown'}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <span className="text-muted">Not assigned</span>
                )}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                Enrollment Date
              </dt>
              <dd className="mt-1 break-words text-sm text-ink">
                {formatAcademicDate(data.enrollment_date)}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                Enrollment Status
              </dt>
              <dd className="mt-1 break-words text-sm text-ink">
                {data.enrollment_status ? (
                  <Badge
                    dot={false}
                    variant={data.enrollment_status === 'enrolled' ? 'success' : 'neutral'}
                  >
                    {getEnrollmentStatusLabel(data.enrollment_status)}
                  </Badge>
                ) : (
                  <span className="text-muted">Not enrolled</span>
                )}
              </dd>
            </div>
          </dl>

          {hasCurrentEnrollments(data) && (
            <section className="mt-6" aria-labelledby="current-enrollments-heading">
              <h3
                className="text-sm font-semibold uppercase tracking-wide text-muted"
                id="current-enrollments-heading"
              >
                Current Enrollments
              </h3>
              <DataTable
                caption="Current course enrollments"
                columns={columns}
                getRowKey={(enrollment) => enrollment.id}
                rows={data.current_enrollments}
              />
            </section>
          )}
        </div>
      </Card>

      {dialog && (
        <StudentAcademicProfileForm
          profile={dialog}
          onCancel={handleCancel}
          onSaved={handleSaved}
        />
      )}
    </>
  )
}
