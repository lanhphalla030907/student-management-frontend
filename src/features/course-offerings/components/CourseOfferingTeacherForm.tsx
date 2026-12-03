import { type FormEvent, useRef, useState } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import {
  Alert,
  ErrorState,
  LoadingState,
} from '../../../components/ui/Feedback'
import { FormField } from '../../../components/ui/FormField'
import { Select } from '../../../components/ui/Select'
import { ApiError } from '../../../lib/api-client'
import { useTeachers } from '../../teachers/hooks/useTeachers'
import { assignCourseOfferingTeacher } from '../course-offerings-api'
import { useCourseOffering } from '../hooks/useCourseOfferings'
import {
  getCourseOfferingTeacherName,
  getSubjectTeacherMutationError,
} from '../subject-teacher-utils'
import type { CourseOffering } from '../types'

interface CourseOfferingTeacherFormProps {
  offeringId: number
  onCancel: () => void
  onSaved: (message: string) => void
}

interface CourseOfferingTeacherFormBodyProps {
  offering: CourseOffering
  onCancel: () => void
  onSaved: (message: string) => void
}

function CourseOfferingTeacherFormBody({
  offering,
  onCancel,
  onSaved,
}: CourseOfferingTeacherFormBodyProps) {
  const isReplacing = offering.teacher !== null
  const teachers = useTeachers({
    search: '',
    status: 'active',
    page: 1,
    perPage: 100,
  })
  const [selectedTeacherId, setSelectedTeacherId] = useState(
    offering.teacher && offering.teacher.status === 'active'
      ? String(offering.teacher.id)
      : '',
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const submissionInProgress = useRef(false)

  const teacherOptions = teachers.data?.teachers ?? []
  const hasActiveTeachers = teacherOptions.length > 0
  const hasTruncatedTeachers =
    teachers.data !== null &&
    teachers.data.pagination.total > teacherOptions.length

  function fieldError(field: string): string | undefined {
    return fieldErrors[field]?.join(' ')
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault()
    if (submissionInProgress.current) {
      return
    }

    setFormError(null)
    setFieldErrors({})

    const teacherId = Number(selectedTeacherId)
    if (!Number.isInteger(teacherId) || teacherId <= 0) {
      const message = 'Select an active teacher before saving.'
      setFieldErrors({ teacher_id: [message] })
      setFormError(message)
      return
    }

    submissionInProgress.current = true
    setIsSubmitting(true)

    try {
      await assignCourseOfferingTeacher(offering.id, { teacher_id: teacherId })
      onSaved(
        isReplacing
          ? 'Subject teacher replaced successfully.'
          : 'Subject teacher assigned successfully.',
      )
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(error.validationErrors)
      }
      setFormError(
        getSubjectTeacherMutationError(
          error,
          'The subject teacher assignment could not be saved. Please try again.',
        ),
      )
    } finally {
      submissionInProgress.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="mb-6 p-4 sm:p-5">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2
            className="text-lg font-semibold text-ink"
            id="course-offering-teacher-form-title"
          >
            {isReplacing ? 'Replace subject teacher' : 'Assign subject teacher'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {offering.course.title ?? 'Course'} ({offering.course.code ?? '—'}) ·{' '}
            {offering.class_group.name ?? 'Class group'} ·{' '}
            {offering.academic_year}
            {offering.term ? ` (${offering.term})` : ''}
          </p>
        </div>
        <Button
          disabled={isSubmitting}
          size="sm"
          type="button"
          variant="ghost"
          onClick={onCancel}
        >
          Close
        </Button>
      </div>

      <div className="mb-4 rounded-control border border-line/70 bg-canvas/60 px-3.5 py-3 text-sm">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">
          Current subject teacher
        </p>
        {offering.teacher ? (
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span className="font-medium text-ink">
              {getCourseOfferingTeacherName(offering.teacher)}
            </span>
            {offering.teacher.employee_id && (
              <span className="text-xs text-muted">
                ({offering.teacher.employee_id})
              </span>
            )}
            {offering.teacher.status &&
              offering.teacher.status !== 'active' && (
                <Badge variant="warning">{offering.teacher.status}</Badge>
              )}
          </div>
        ) : (
          <p className="mt-1 text-muted">No subject teacher assigned yet.</p>
        )}
      </div>

      {teachers.error && (
        <Alert className="mb-4" tone="error">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>{teachers.error}</span>
            <Button
              size="sm"
              type="button"
              variant="secondary"
              onClick={teachers.retry}
            >
              Retry loading teachers
            </Button>
          </div>
        </Alert>
      )}

      {formError && (
        <Alert className="mb-4" tone="error">
          {formError}
        </Alert>
      )}

      {teachers.isLoading ? (
        <LoadingState label="Loading active teachers…" />
      ) : teachers.error ? null : !hasActiveTeachers ? (
        <Alert tone="warning">
          No active teachers are available. Create or activate a teacher before
          assigning a subject teacher.
        </Alert>
      ) : (
        <form
          aria-busy={isSubmitting}
          aria-labelledby="course-offering-teacher-form-title"
          className="space-y-4"
          noValidate
          onSubmit={handleSubmit}
        >
          <div className="max-w-md">
            <FormField
              error={fieldError('teacher_id')}
              helperText={
                hasTruncatedTeachers
                  ? 'Showing the first 100 active teachers.'
                  : 'Only active teachers can be assigned to a course offering.'
              }
              htmlFor="course-offering-teacher-select"
              label="Subject teacher"
            >
              <Select
                disabled={isSubmitting}
                id="course-offering-teacher-select"
                invalid={Boolean(fieldError('teacher_id'))}
                name="teacher_id"
                required
                value={selectedTeacherId}
                onChange={(event) => {
                  setSelectedTeacherId(event.currentTarget.value)
                  setFormError(null)
                  setFieldErrors({})
                }}
              >
                <option value="" disabled>
                  Select an active teacher
                </option>
                {teacherOptions.map((teacher) => (
                  <option key={teacher.id} value={String(teacher.id)}>
                    {teacher.first_name} {teacher.last_name} (
                    {teacher.employee_id})
                    {offering.teacher_id === teacher.id ? ' — Current' : ''}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button loading={isSubmitting} type="submit">
              {isSubmitting
                ? 'Saving…'
                : isReplacing
                  ? 'Replace teacher'
                  : 'Assign teacher'}
            </Button>
            <Button
              disabled={isSubmitting}
              type="button"
              variant="secondary"
              onClick={onCancel}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
    </Card>
  )
}

export function CourseOfferingTeacherForm({
  offeringId,
  onCancel,
  onSaved,
}: CourseOfferingTeacherFormProps) {
  const existing = useCourseOffering(offeringId)

  if (existing.isLoading) {
    return (
      <Card className="mb-6 p-4 sm:p-5">
        <LoadingState label="Loading course offering details…" />
      </Card>
    )
  }

  if (existing.error || !existing.data) {
    return (
      <Card className="mb-6 p-4 sm:p-5">
        <ErrorState
          title="Course offering could not be loaded"
          description={
            existing.error ??
            'The selected course offering details are unavailable.'
          }
          onRetry={existing.retry}
        />
        <div className="mt-4 flex justify-center">
          <Button type="button" variant="secondary" onClick={onCancel}>
            Close
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <CourseOfferingTeacherFormBody
      key={`teacher-${existing.data.id}-${existing.data.teacher_id ?? 'unassigned'}`}
      offering={existing.data}
      onCancel={onCancel}
      onSaved={onSaved}
    />
  )
}
