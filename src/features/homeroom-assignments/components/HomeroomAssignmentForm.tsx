import { type FormEvent, useRef, useState } from 'react'
import { Alert, ErrorState, LoadingState } from '../../../components/ui/Feedback'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { FormField } from '../../../components/ui/FormField'
import { Select } from '../../../components/ui/Select'
import { ApiError } from '../../../lib/api-client'
import { useAcademicYears } from '../../academic-periods/hooks/useAcademicYears'
import { useClassGroups } from '../../class-groups/hooks/useClassGroups'
import { useTeachers } from '../../teachers/hooks/useTeachers'
import {
  createHomeroomAssignment,
  updateHomeroomAssignment,
} from '../homeroom-assignments-api'
import { useHomeroomAssignment } from '../hooks/useHomeroomAssignments'
import type { HomeroomAssignment, HomeroomAssignmentInput } from '../types'

interface HomeroomAssignmentFormProps {
  assignmentId?: number | null
  onCancel: () => void
  onSaved: (message: string) => void
}

interface HomeroomAssignmentFormBodyProps {
  assignment: HomeroomAssignment | null
  onCancel: () => void
  onSaved: (message: string) => void
}

function HomeroomAssignmentFormBody({
  assignment,
  onCancel,
  onSaved,
}: HomeroomAssignmentFormBodyProps) {
  const isEditing = assignment !== null
  const academicYears = useAcademicYears({ page: 1, perPage: 100 })
  const classGroups = useClassGroups({ page: 1, perPage: 100 })
  const teachers = useTeachers({
    search: '',
    status: 'active',
    page: 1,
    perPage: 100,
  })
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState(
    assignment ? String(assignment.academic_year_id) : '',
  )
  const [selectedClassGroupId, setSelectedClassGroupId] = useState(
    assignment ? String(assignment.class_group_id) : '',
  )
  const [selectedTeacherId, setSelectedTeacherId] = useState(
    assignment ? String(assignment.teacher_id) : '',
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const submissionInProgress = useRef(false)

  const yearOptions = academicYears.data?.academic_years ?? []
  const classGroupOptions = classGroups.data?.data ?? []
  const teacherOptions = teachers.data?.teachers ?? []

  const effectiveAcademicYearId =
    selectedAcademicYearId ||
    String(
      yearOptions.find((year) => year.is_current)?.id ??
        yearOptions[0]?.id ??
        '',
    )
  const effectiveClassGroupId =
    selectedClassGroupId || String(classGroupOptions[0]?.id ?? '')
  const effectiveTeacherId =
    selectedTeacherId || String(teacherOptions[0]?.id ?? '')

  const showCurrentYearOption =
    assignment !== null &&
    !yearOptions.some((year) => year.id === assignment.academic_year_id)
  const showCurrentClassGroupOption =
    assignment !== null &&
    !classGroupOptions.some(
      (classGroup) => classGroup.id === assignment.class_group_id,
    )
  const showCurrentTeacherOption =
    assignment !== null &&
    !teacherOptions.some((teacher) => teacher.id === assignment.teacher_id)

  const lookupError =
    academicYears.error ?? classGroups.error ?? teachers.error
  const lookupsLoading =
    academicYears.isLoading || classGroups.isLoading || teachers.isLoading
  const lookupsAvailable =
    (yearOptions.length > 0 || showCurrentYearOption) &&
    (classGroupOptions.length > 0 || showCurrentClassGroupOption) &&
    (teacherOptions.length > 0 || showCurrentTeacherOption)

  function retryLookups(): void {
    if (academicYears.error) {
      academicYears.retry()
    }
    if (classGroups.error) {
      classGroups.retry()
    }
    if (teachers.error) {
      teachers.retry()
    }
  }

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

    const academicYearId = Number(effectiveAcademicYearId)
    const classGroupId = Number(effectiveClassGroupId)
    const teacherId = Number(effectiveTeacherId)

    if (!academicYearId || !classGroupId || !teacherId) {
      setFormError(
        'Select an academic year, class group, and teacher before saving.',
      )
      return
    }

    const input: HomeroomAssignmentInput = {
      academic_year_id: academicYearId,
      class_group_id: classGroupId,
      teacher_id: teacherId,
    }

    submissionInProgress.current = true
    setIsSubmitting(true)

    try {
      if (assignment) {
        await updateHomeroomAssignment(assignment.id, input)
      } else {
        await createHomeroomAssignment(input)
      }

      onSaved(
        isEditing
          ? 'Homeroom assignment updated successfully.'
          : 'Homeroom assignment created successfully.',
      )
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(error.validationErrors)
      }
      setFormError(
        error instanceof Error
          ? error.message
          : 'The homeroom assignment could not be saved. Please try again.',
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
            id="homeroom-assignment-form-title"
          >
            {isEditing
              ? 'Edit homeroom assignment'
              : 'Assign homeroom teacher'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {isEditing
              ? 'Update the assigned homeroom teacher, class group, or academic year.'
              : 'Assign one active homeroom teacher to a class group for a specific academic year.'}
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

      {lookupError && (
        <Alert className="mb-4" tone="error">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>{lookupError}</span>
            <Button
              size="sm"
              type="button"
              variant="secondary"
              onClick={retryLookups}
            >
              Retry loading options
            </Button>
          </div>
        </Alert>
      )}

      {formError && (
        <Alert className="mb-4" tone="error">
          {formError}
        </Alert>
      )}

      {lookupsLoading ? (
        <LoadingState label="Loading academic years, class groups, and teachers…" />
      ) : !lookupsAvailable ? (
        <Alert tone="warning">
          Academic years, class groups, and active teachers must exist before
          creating a homeroom assignment.
        </Alert>
      ) : (
        <form
          aria-labelledby="homeroom-assignment-form-title"
          className="grid gap-4 sm:grid-cols-3"
          noValidate
          onSubmit={handleSubmit}
        >
          <FormField
            error={fieldError('academic_year_id')}
            htmlFor="homeroom-form-academic-year"
            label="Academic year"
          >
            <Select
              disabled={isSubmitting}
              id="homeroom-form-academic-year"
              invalid={Boolean(fieldError('academic_year_id'))}
              name="academic_year_id"
              required
              value={effectiveAcademicYearId}
              onChange={(event) => {
                setSelectedAcademicYearId(event.currentTarget.value)
                setFormError(null)
              }}
            >
              {showCurrentYearOption && assignment && (
                <option value={String(assignment.academic_year_id)}>
                  {assignment.academic_year.name ??
                    `Academic year #${assignment.academic_year_id}`}
                </option>
              )}
              {yearOptions.map((year) => (
                <option key={year.id} value={String(year.id)}>
                  {year.name}
                  {year.is_current ? ' (Current)' : ''}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField
            error={fieldError('class_group_id')}
            htmlFor="homeroom-form-class-group"
            label="Class group"
          >
            <Select
              disabled={isSubmitting}
              id="homeroom-form-class-group"
              invalid={Boolean(fieldError('class_group_id'))}
              name="class_group_id"
              required
              value={effectiveClassGroupId}
              onChange={(event) => {
                setSelectedClassGroupId(event.currentTarget.value)
                setFormError(null)
              }}
            >
              {showCurrentClassGroupOption && assignment && (
                <option value={String(assignment.class_group_id)}>
                  {assignment.class_group.name ??
                    `Class group #${assignment.class_group_id}`}
                  {assignment.class_group.code
                    ? ` (${assignment.class_group.code})`
                    : ''}
                </option>
              )}
              {classGroupOptions.map((classGroup) => (
                <option key={classGroup.id} value={String(classGroup.id)}>
                  {classGroup.name} ({classGroup.code})
                </option>
              ))}
            </Select>
          </FormField>

          <FormField
            error={fieldError('teacher_id')}
            htmlFor="homeroom-form-teacher"
            label="Homeroom teacher"
          >
            <Select
              disabled={isSubmitting}
              id="homeroom-form-teacher"
              invalid={Boolean(fieldError('teacher_id'))}
              name="teacher_id"
              required
              value={effectiveTeacherId}
              onChange={(event) => {
                setSelectedTeacherId(event.currentTarget.value)
                setFormError(null)
              }}
            >
              {showCurrentTeacherOption && assignment && (
                <option value={String(assignment.teacher_id)}>
                  {[
                    assignment.teacher.first_name,
                    assignment.teacher.last_name,
                  ]
                    .filter(Boolean)
                    .join(' ') || `Teacher #${assignment.teacher_id}`}
                  {assignment.teacher.employee_id
                    ? ` (${assignment.teacher.employee_id})`
                    : ''}
                </option>
              )}
              {teacherOptions.map((teacher) => (
                <option key={teacher.id} value={String(teacher.id)}>
                  {teacher.first_name} {teacher.last_name} ({teacher.employee_id}
                  )
                </option>
              ))}
            </Select>
          </FormField>

          <div className="flex flex-wrap items-center gap-3 pt-2 sm:col-span-3">
            <Button loading={isSubmitting} type="submit">
              {isSubmitting
                ? 'Saving…'
                : isEditing
                  ? 'Save changes'
                  : 'Create assignment'}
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

export function HomeroomAssignmentForm({
  assignmentId = null,
  onCancel,
  onSaved,
}: HomeroomAssignmentFormProps) {
  const existing = useHomeroomAssignment(assignmentId)

  if (assignmentId !== null && existing.isLoading) {
    return (
      <Card className="mb-6 p-4 sm:p-5">
        <LoadingState label="Loading homeroom assignment details…" />
      </Card>
    )
  }

  if (assignmentId !== null && existing.error) {
    return (
      <Card className="mb-6 p-4 sm:p-5">
        <ErrorState
          title="Homeroom assignment could not be loaded"
          description={existing.error}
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
    <HomeroomAssignmentFormBody
      key={existing.data ? `edit-${existing.data.id}` : 'create'}
      assignment={existing.data}
      onCancel={onCancel}
      onSaved={onSaved}
    />
  )
}
