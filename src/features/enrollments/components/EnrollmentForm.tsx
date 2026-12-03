import {
  type FormEvent,
  useDeferredValue,
  useRef,
  useState,
} from 'react'
import { Alert } from '../../../components/ui/Feedback'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { ApiError } from '../../../lib/api-client'
import { useCourseOfferings } from '../../course-offerings/hooks/useCourseOfferings'
import { useStudents } from '../../students/hooks/useStudents'
import {
  createEnrollment,
  updateEnrollment,
} from '../enrollments-api'
import type {
  CreateEnrollmentInput,
  Enrollment,
  EnrollmentStatus,
  EnrollmentStudent,
  UpdateEnrollmentInput,
} from '../types'

interface EnrollmentFormProps {
  enrollment?: Enrollment | null
  onCancel: () => void
  onSaved: (message: string) => void
}

function readStatus(value: string): EnrollmentStatus {
  return value === 'dropped' || value === 'completed' ? value : 'enrolled'
}

export function EnrollmentForm({
  enrollment = null,
  onCancel,
  onSaved,
}: EnrollmentFormProps) {
  const isEditing = enrollment !== null
  const [studentSearch, setStudentSearch] = useState('')
  const deferredStudentSearch = useDeferredValue(studentSearch.trim())
  const students = useStudents({
    search: deferredStudentSearch,
    status: '',
    sortBy: 'name',
    sortOrder: 'asc',
    page: 1,
    perPage: 100,
  })
  const courseOfferings = useCourseOfferings({ page: 1, perPage: 100 })
  const [selectedStudentId, setSelectedStudentId] = useState(
    enrollment?.student.id ? String(enrollment.student.id) : '',
  )
  const [selectedStudent, setSelectedStudent] =
    useState<EnrollmentStudent | null>(enrollment?.student ?? null)
  const [selectedOfferingId, setSelectedOfferingId] = useState(
    enrollment?.course_offering.id
      ? String(enrollment.course_offering.id)
      : '',
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const submissionInProgress = useRef(false)
  const lookupError = students.error ?? courseOfferings.error
  const lookupsLoading = students.isLoading || courseOfferings.isLoading
  const studentOptions = students.data?.students ?? []
  const allOfferingOptions = courseOfferings.data?.data ?? []
  const offeringOptions = isEditing
    ? allOfferingOptions
    : allOfferingOptions.filter((offering) => offering.status === 'active')
  const showSelectedStudent =
    selectedStudent !== null &&
    selectedStudent.id !== null &&
    selectedStudentId === String(selectedStudent.id) &&
    !studentOptions.some((student) => student.id === selectedStudent.id)
  const hasCurrentOffering =
    enrollment?.course_offering.id !== null &&
    enrollment?.course_offering.id !== undefined &&
    !offeringOptions.some(
      (offering) => offering.id === enrollment.course_offering.id,
    )
  const lookupsAvailable =
    (studentOptions.length > 0 || showSelectedStudent) &&
    offeringOptions.length > 0

  function retryLookups(): void {
    if (students.error) {
      students.retry()
    }
    if (courseOfferings.error) {
      courseOfferings.retry()
    }
  }

  function fieldError(field: string): string | undefined {
    return fieldErrors[field]?.join(' ')
  }

  function handleStudentChange(studentId: string): void {
    setSelectedStudentId(studentId)
    const student = studentOptions.find(
      (option) => String(option.id) === studentId,
    )

    if (student) {
      setSelectedStudent(student)
      return
    }

    if (selectedStudent && String(selectedStudent.id) === studentId) {
      return
    }

    setSelectedStudent(null)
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

    const formData = new FormData(event.currentTarget)
    const studentId = Number(formData.get('student_id') ?? 0)
    const courseOfferingId = Number(formData.get('course_offering_id') ?? 0)
    const status = readStatus(String(formData.get('status') ?? ''))

    if (!studentId || !courseOfferingId) {
      setFormError('Select both a student and a course offering.')
      return
    }

    submissionInProgress.current = true
    setIsSubmitting(true)

    try {
      if (enrollment) {
        const input: UpdateEnrollmentInput = {
          student_id: studentId,
          course_offering_id: courseOfferingId,
          status,
        }
        await updateEnrollment(enrollment.id, input)
      } else {
        const input: CreateEnrollmentInput = {
          student_id: studentId,
          course_offering_id: courseOfferingId,
          status,
        }
        const enrolledAt = String(
          formData.get('enrolled_at') ?? '',
        ).trim()
        if (enrolledAt) {
          input.enrolled_at = enrolledAt
        }
        await createEnrollment(input)
      }

      onSaved(
        isEditing
          ? 'Enrollment updated successfully.'
          : 'Enrollment created successfully.',
      )
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(error.validationErrors)
      }
      setFormError(
        error instanceof Error
          ? error.message
          : 'The enrollment could not be saved. Please try again.',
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
          <h2 className="text-lg font-semibold text-ink">
            {isEditing ? 'Edit enrollment' : 'Create enrollment'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {isEditing
              ? 'Update the student, course offering, or enrollment status.'
              : 'Enroll a student in an active course offering.'}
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
        <Alert
          className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
          tone="error"
        >
          <span>{lookupError}</span>
          <Button
            className="w-full sm:w-auto"
            onClick={retryLookups}
            size="sm"
            type="button"
            variant="secondary"
          >
            Retry
          </Button>
        </Alert>
      )}

      {!lookupsLoading && !lookupError && !lookupsAvailable && (
        <Alert className="mb-5" tone="warning">
          Students and active course offerings are required before an
          enrollment can be added. Make sure both records exist.
        </Alert>
      )}

      {formError && (
        <Alert className="mb-5" tone="error">
          {formError}
        </Alert>
      )}

      <form
        aria-busy={isSubmitting}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        onSubmit={handleSubmit}
      >
        <fieldset disabled={isSubmitting} className="contents">
          <FormField
            error={fieldError('student_id')}
            htmlFor="enrollment-form-student"
            label="Student"
          >
            <Select
              disabled={students.isLoading}
              id="enrollment-form-student"
              invalid={Boolean(fieldError('student_id'))}
              name="student_id"
              onChange={(event) =>
                handleStudentChange(event.currentTarget.value)
              }
              required
              value={selectedStudentId}
            >
              <option value="" disabled>
                {students.isLoading
                  ? 'Loading students…'
                  : 'Select a student'}
              </option>
              {showSelectedStudent && (
                <option value={selectedStudent.id ?? ''}>
                  {selectedStudent.name ?? 'Current student'} (current)
                </option>
              )}
              {studentOptions.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name} ({student.email})
                </option>
              ))}
            </Select>
            <Input
              aria-label="Filter students by name or email"
              autoComplete="off"
              className="mt-2"
              onChange={(event) => setStudentSearch(event.currentTarget.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                }
              }}
              placeholder="Type to filter students by name or email"
              type="search"
              value={studentSearch}
            />
          </FormField>

          <FormField
            error={fieldError('course_offering_id')}
            htmlFor="enrollment-form-offering"
            label="Course offering"
          >
            <Select
              disabled={courseOfferings.isLoading}
              id="enrollment-form-offering"
              invalid={Boolean(fieldError('course_offering_id'))}
              name="course_offering_id"
              onChange={(event) =>
                setSelectedOfferingId(event.currentTarget.value)
              }
              required
              value={selectedOfferingId}
            >
              <option value="" disabled>
                {courseOfferings.isLoading
                  ? 'Loading course offerings…'
                  : 'Select a course offering'}
              </option>
              {hasCurrentOffering && (
                <option value={enrollment?.course_offering.id ?? ''}>
                  {enrollment?.course_offering.course.title ??
                    'Current course offering'}{' '}
                  (current)
                </option>
              )}
              {offeringOptions.map((offering) => (
                <option key={offering.id} value={offering.id}>
                  {offering.course.title ?? 'Course'} ·{' '}
                  {offering.class_group.name ?? 'Class group'} ·{' '}
                  {offering.academic_year}
                  {offering.term ? ` · ${offering.term}` : ''}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField
            error={fieldError('status')}
            htmlFor="enrollment-form-status"
            label="Status"
          >
            <Select
              defaultValue={enrollment?.status ?? 'enrolled'}
              id="enrollment-form-status"
              invalid={Boolean(fieldError('status'))}
              name="status"
            >
              <option value="enrolled">Enrolled</option>
              <option value="dropped">Dropped</option>
              <option value="completed">Completed</option>
            </Select>
          </FormField>

          {!isEditing && (
            <FormField
              error={fieldError('enrolled_at')}
              helperText="Optional. Defaults to the current time when left blank."
              htmlFor="enrollment-form-enrolled-at"
              label="Enrolled on"
            >
              <Input
                id="enrollment-form-enrolled-at"
                invalid={Boolean(fieldError('enrolled_at'))}
                name="enrolled_at"
                type="date"
              />
            </FormField>
          )}

          <div className="flex flex-wrap gap-3 sm:col-span-2 xl:col-span-3">
            <Button
              disabled={
                isSubmitting ||
                lookupsLoading ||
                Boolean(lookupError) ||
                !lookupsAvailable
              }
              loading={isSubmitting}
              type="submit"
            >
              {isSubmitting
                ? 'Saving…'
                : isEditing
                  ? 'Update enrollment'
                  : 'Create enrollment'}
            </Button>
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </fieldset>
      </form>
    </Card>
  )
}
