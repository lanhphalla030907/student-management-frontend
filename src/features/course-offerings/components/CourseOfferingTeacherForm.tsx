import { type FormEvent, useRef, useState } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import {
  Alert,
  ErrorState,
  LoadingState,
} from '../../../components/ui/Feedback'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { ApiError } from '../../../lib/api-client'
import { useTeachers } from '../../teachers/hooks/useTeachers'
import { assignCourseOfferingTeacher } from '../course-offerings-api'
import { useCourseOffering } from '../hooks/useCourseOfferings'
import {
  getCourseOfferingTeacherInitials,
  getCourseOfferingTeacherName,
  getSubjectTeacherMutationError,
} from '../subject-teacher-utils'
import type { CourseOffering } from '../types'
import { CourseOfferingModal } from './CourseOfferingModal'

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
  const [teacherSearch, setTeacherSearch] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const submissionInProgress = useRef(false)

  const teacherOptions = teachers.data?.teachers ?? []
  const normalizedSearch = teacherSearch.trim().toLowerCase()
  const visibleTeacherOptions = normalizedSearch
    ? teacherOptions.filter((teacher) => {
        const haystack = [
          teacher.first_name,
          teacher.last_name,
          teacher.employee_id,
          teacher.email,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()

        return haystack.includes(normalizedSearch)
      })
    : teacherOptions
  const hasActiveTeachers = teacherOptions.length > 0
  const hasTruncatedTeachers =
    teachers.data !== null &&
    teachers.data.pagination.total > teacherOptions.length
  const effectiveSelectedTeacherId = visibleTeacherOptions.some(
    (teacher) => String(teacher.id) === selectedTeacherId,
  )
    ? selectedTeacherId
    : ''
  const modalSubtitle = `${offering.course.title ?? 'Course'} (${offering.course.code ?? '—'}) · ${offering.class_group.name ?? 'Class group'} · ${offering.academic_year}${offering.term ? ` (${offering.term})` : ''}`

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

    const teacherId = Number(effectiveSelectedTeacherId)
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
    <CourseOfferingModal
      disabled={isSubmitting}
      maxWidthClassName="max-w-lg"
      open
      subtitle={modalSubtitle}
      title={isReplacing ? 'Replace subject teacher' : 'Assign subject teacher'}
      onClose={onCancel}
    >
      <div className="mb-4 rounded-control border border-line bg-canvas/60 px-3.5 py-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
          Current assignment
        </p>
        {offering.teacher ? (
          <div className="mt-2 flex items-center gap-3">
            <span
              aria-hidden="true"
              className={`grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold ${
                offering.teacher.status === 'active'
                  ? 'bg-brand-100 text-brand-700'
                  : 'bg-warning-100 text-warning-800'
              }`}
            >
              {getCourseOfferingTeacherInitials(offering.teacher)}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-sm font-semibold text-ink">
                  {getCourseOfferingTeacherName(offering.teacher)}
                </p>
                {offering.teacher.status &&
                  offering.teacher.status !== 'active' && (
                    <Badge variant="warning">{offering.teacher.status}</Badge>
                  )}
              </div>
              <p className="truncate text-xs text-muted">
                {offering.teacher.employee_id ??
                  `Teacher #${offering.teacher.id}`}
                {offering.teacher.email ? ` · ${offering.teacher.email}` : ''}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-2 flex items-center gap-2">
            <Badge variant="neutral">Unassigned</Badge>
            <span className="text-xs text-muted">
              No subject teacher assigned yet.
            </span>
          </div>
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
        <div className="space-y-4">
          <Alert tone="warning">
            No active teachers are available. Create or activate a teacher
            before assigning a subject teacher.
          </Alert>
          <div className="flex justify-end border-t border-line pt-4">
            <Button type="button" variant="secondary" onClick={onCancel}>
              Close
            </Button>
          </div>
        </div>
      ) : (
        <form
          aria-busy={isSubmitting}
          className="space-y-4"
          noValidate
          onSubmit={handleSubmit}
        >
          {teacherOptions.length > 5 && (
            <FormField
              htmlFor="course-offering-teacher-search"
              label="Quick filter"
            >
              <Input
                disabled={isSubmitting}
                id="course-offering-teacher-search"
                placeholder="Filter active teachers by name, ID, or email…"
                type="search"
                value={teacherSearch}
                onChange={(event) =>
                  setTeacherSearch(event.currentTarget.value)
                }
              />
            </FormField>
          )}

          <FormField
            error={fieldError('teacher_id')}
            helperText={
              normalizedSearch
                ? `Showing ${visibleTeacherOptions.length} of ${teacherOptions.length} active teachers.`
                : hasTruncatedTeachers
                  ? 'Showing the first 100 active teachers.'
                  : 'Only active teachers can be assigned to a course offering.'
            }
            htmlFor="course-offering-teacher-select"
            label="Active subject teacher"
          >
            <Select
              disabled={isSubmitting}
              id="course-offering-teacher-select"
              invalid={Boolean(fieldError('teacher_id'))}
              name="teacher_id"
              required
              value={effectiveSelectedTeacherId}
              onChange={(event) => {
                setSelectedTeacherId(event.currentTarget.value)
                setFormError(null)
                setFieldErrors({})
              }}
            >
              <option value="" disabled>
                {visibleTeacherOptions.length === 0
                  ? 'No active teachers match your filter'
                  : 'Select an active teacher'}
              </option>
              {visibleTeacherOptions.map((teacher) => (
                <option key={teacher.id} value={String(teacher.id)}>
                  {teacher.first_name} {teacher.last_name} ({teacher.employee_id}
                  ){offering.teacher_id === teacher.id ? ' — Current' : ''}
                </option>
              ))}
            </Select>
          </FormField>

          <div className="flex flex-wrap justify-end gap-3 border-t border-line pt-4">
            <Button
              disabled={isSubmitting}
              type="button"
              variant="secondary"
              onClick={onCancel}
            >
              Cancel
            </Button>
            <Button loading={isSubmitting} type="submit">
              {isSubmitting
                ? 'Saving…'
                : isReplacing
                  ? 'Save replacement'
                  : 'Assign teacher'}
            </Button>
          </div>
        </form>
      )}
    </CourseOfferingModal>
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
      <CourseOfferingModal
        maxWidthClassName="max-w-lg"
        open
        subtitle="Fetching latest course offering and teacher assignment details."
        title="Subject teacher assignment"
        onClose={onCancel}
      >
        <LoadingState label="Loading course offering details…" />
      </CourseOfferingModal>
    )
  }

  if (existing.error || !existing.data) {
    return (
      <CourseOfferingModal
        maxWidthClassName="max-w-lg"
        open
        title="Course offering could not be loaded"
        onClose={onCancel}
      >
        <ErrorState
          description={
            existing.error ??
            'The selected course offering details are unavailable.'
          }
          title="Unable to open subject teacher assignment"
          onRetry={existing.retry}
        />
        <div className="mt-4 flex justify-end border-t border-line pt-4">
          <Button type="button" variant="secondary" onClick={onCancel}>
            Close
          </Button>
        </div>
      </CourseOfferingModal>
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
