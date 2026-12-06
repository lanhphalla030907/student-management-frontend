import { type ReactNode, useState } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
import { Alert, EmptyState, ErrorState } from '../../../components/ui/Feedback'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import {
  formatAcademicDate,
  getAcademicFieldValue,
  getAcademicProfileLoadErrorCopy,
  getAcademicYearDateRange,
  getAcademicYearLabel,
  getCourseOfferingClassCode,
  getCourseOfferingClassLabel,
  getCourseOfferingCourseCode,
  getCourseOfferingCourseLabel,
  getCourseOfferingTermLabel,
  getCurrentClassesForDisplay,
  getEnrollmentStatusLabel,
  getStudentTypeLabel,
  hasCurrentEnrollments,
} from '../academic-profile-utils'
import { useStudentAcademicProfile } from '../hooks/useStudentAcademicProfile'
import type {
  StudentAcademicProfileCurrentEnrollment,
  StudentAcademicProfileData,
} from '../types'
import { StudentAcademicProfileForm } from './StudentAcademicProfileForm'

interface StudentAcademicProfileSectionProps {
  studentId: number
  canManage: boolean
  enabled?: boolean
}

interface FeedbackMessage {
  tone: 'success' | 'warning' | 'error'
  message: string
}

function DetailItem({
  label,
  value,
}: {
  label: string
  value: ReactNode
}) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-muted">
        {label}
      </dt>
      <dd className="mt-1 break-words text-sm text-ink">{value}</dd>
    </div>
  )
}

function SectionHeader({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div>
        <h2 className="text-lg font-semibold text-ink">Academic information</h2>
        <p className="mt-1 text-sm leading-6 text-muted">
          Admission details, current academic year, class assignments, and
          enrollments.
        </p>
      </div>
      {children}
    </div>
  )
}

export function StudentAcademicProfileSection({
  studentId,
  canManage,
  enabled = true,
}: StudentAcademicProfileSectionProps) {
  const { data, errorKind, errorMessage, isLoading, retry, replaceData } =
    useStudentAcademicProfile({ studentId, enabled })
  const [isEditing, setIsEditing] = useState(false)
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null)

  if (!enabled) {
    return null
  }

  const errorCopy = errorKind ? getAcademicProfileLoadErrorCopy(errorKind) : null

  function openEditor(): void {
    setFeedback(null)
    setIsEditing(true)
  }

  function handleSaved(profile: StudentAcademicProfileData): void {
    replaceData(profile)
    setFeedback({
      tone: 'success',
      message: 'Academic profile updated successfully.',
    })
    setIsEditing(false)
  }

  if (isLoading) {
    return (
      <Card aria-label="Academic information" className="mt-5 overflow-hidden">
        <SectionHeader>
          <span className="text-xs text-muted">Loading…</span>
        </SectionHeader>
        <TableSkeleton columns={3} rows={3} />
      </Card>
    )
  }

  if (errorKind && errorCopy) {
    return (
      <Card aria-label="Academic information" className="mt-5 overflow-hidden">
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

  if (!data) {
    return null
  }

  const currentClasses = getCurrentClassesForDisplay(data)
  const academicYearRange = getAcademicYearDateRange(
    data.current_academic_year,
  )
  const hasEnrollments = hasCurrentEnrollments(data)
  const enrollmentEmptyDescription = data.current_academic_year
    ? 'This student is not enrolled in any course offerings for the current academic year.'
    : 'No academic year is currently active, so current enrollments cannot be shown.'

  const columns: TableColumn<StudentAcademicProfileCurrentEnrollment>[] = [
    {
      key: 'course',
      header: 'Course',
      render: (enrollment) => {
        const code = getCourseOfferingCourseCode(enrollment)

        return (
          <div className="min-w-0">
            <p className="font-semibold text-ink">
              {getCourseOfferingCourseLabel(enrollment)}
            </p>
            {code && <p className="mt-1 text-xs text-muted">{code}</p>}
          </div>
        )
      },
    },
    {
      key: 'class',
      header: 'Class',
      render: (enrollment) => {
        const code = getCourseOfferingClassCode(enrollment)

        return (
          <div className="min-w-0">
            <p className="font-semibold text-ink">
              {getCourseOfferingClassLabel(enrollment)}
            </p>
            {code && <p className="mt-1 text-xs text-muted">{code}</p>}
          </div>
        )
      },
    },
    {
      key: 'term',
      header: 'Term',
      render: (enrollment) => (
        <p className="text-muted">{getCourseOfferingTermLabel(enrollment)}</p>
      ),
    },
    {
      key: 'enrollmentDate',
      header: 'Enrollment Date',
      render: (enrollment) => (
        <p className="text-muted">
          {formatAcademicDate(enrollment.enrollment_date)}
        </p>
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
      <Card aria-label="Academic information" className="mt-5 overflow-hidden">
        <SectionHeader>
          <div className="flex flex-wrap items-center gap-3">
            {currentClasses.length > 0 && (
              <Badge dot={false} variant="neutral">
                {currentClasses.length}{' '}
                {currentClasses.length === 1 ? 'class' : 'classes'}
              </Badge>
            )}
            {hasEnrollments && (
              <Badge dot={false} variant="info">
                {data.current_enrollments.length}{' '}
                {data.current_enrollments.length === 1
                  ? 'enrollment'
                  : 'enrollments'}
              </Badge>
            )}
            {canManage && !isEditing && (
              <Button type="button" onClick={openEditor}>
                Edit academic profile
              </Button>
            )}
          </div>
        </SectionHeader>

        {feedback && (
          <div className="px-5 pt-4 sm:px-6">
            <Alert tone={feedback.tone}>{feedback.message}</Alert>
          </div>
        )}

        <div className="p-5 sm:p-6">
          <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <DetailItem
              label="Admission Number"
              value={getAcademicFieldValue(data.admission_number)}
            />
            <DetailItem
              label="Admission Date"
              value={formatAcademicDate(data.admission_date)}
            />
            <DetailItem
              label="Student Type"
              value={getStudentTypeLabel(data.student_type)}
            />
            <DetailItem
              label="Graduation Date"
              value={formatAcademicDate(data.graduation_date)}
            />
            <DetailItem
              label="Current Academic Year"
              value={
                <div>
                  <p>{getAcademicYearLabel(data.current_academic_year)}</p>
                  {academicYearRange && (
                    <p className="mt-1 text-xs text-muted">
                      {academicYearRange}
                    </p>
                  )}
                </div>
              }
            />
            <DetailItem
              label="Current Grade/Class"
              value={
                currentClasses.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {currentClasses.map((currentClass) => (
                      <Badge
                        dot={false}
                        key={currentClass.key}
                        title={currentClass.code ?? undefined}
                        variant="info"
                      >
                        {currentClass.label}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <span className="text-muted">Not assigned</span>
                )
              }
            />
            <DetailItem
              label="Enrollment Date"
              value={formatAcademicDate(data.enrollment_date)}
            />
            <DetailItem
              label="Enrollment Status"
              value={
                data.enrollment_status ? (
                  <Badge
                    dot={false}
                    variant={
                      data.enrollment_status === 'enrolled'
                        ? 'success'
                        : 'neutral'
                    }
                  >
                    {getEnrollmentStatusLabel(data.enrollment_status)}
                  </Badge>
                ) : (
                  <span className="text-muted">Not enrolled</span>
                )
              }
            />
          </dl>

          <section
            aria-labelledby="current-enrollments-heading"
            className="mt-6"
          >
            <h3
              className="text-sm font-semibold uppercase tracking-wide text-muted"
              id="current-enrollments-heading"
            >
              Current Enrollments
            </h3>
            {hasEnrollments ? (
              <div className="mt-3">
                <DataTable
                  caption="Current course enrollments"
                  columns={columns}
                  getRowKey={(enrollment) => enrollment.id}
                  rows={data.current_enrollments}
                />
              </div>
            ) : (
              <div className="mt-3 rounded-control border border-dashed border-line">
                <EmptyState
                  description={enrollmentEmptyDescription}
                  title="No current enrollments"
                />
              </div>
            )}
          </section>
        </div>
      </Card>

      {isEditing && (
        <StudentAcademicProfileForm
          profile={data}
          onCancel={() => {
            setIsEditing(false)
            setFeedback(null)
          }}
          onSaved={handleSaved}
        />
      )}
    </>
  )
}
