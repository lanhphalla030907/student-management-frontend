import { type FormEvent, useRef, useState } from 'react'
import { Alert } from '../../../components/ui/Feedback'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { FormField } from '../../../components/ui/FormField'
import { Select } from '../../../components/ui/Select'
import { ApiError } from '../../../lib/api-client'
import {
  useAcademicYears,
  useAcademicYearTerms,
} from '../../academic-periods/hooks/useAcademicYears'
import { useClassGroups } from '../../class-groups/hooks/useClassGroups'
import { useCourses } from '../../courses/hooks/useCourses'
import {
  createCourseOffering,
  updateCourseOffering,
} from '../course-offerings-api'
import type {
  CourseOffering,
  CourseOfferingInput,
  CourseOfferingStatus,
} from '../types'

interface CourseOfferingFormProps {
  offering?: CourseOffering | null
  onCancel: () => void
  onSaved: (message: string) => void
}

function readStatus(value: FormDataEntryValue | null): CourseOfferingStatus {
  return value === 'inactive' ? 'inactive' : 'active'
}

export function CourseOfferingForm({
  offering = null,
  onCancel,
  onSaved,
}: CourseOfferingFormProps) {
  const isEditing = offering !== null
  const courses = useCourses({
    search: '',
    status: '',
    page: 1,
    perPage: 100,
  })
  const classGroups = useClassGroups({ page: 1, perPage: 100 })
  const years = useAcademicYears({ page: 1, perPage: 100 })
  const [selectedYearId, setSelectedYearId] = useState(
    offering?.academic_year_id ? String(offering.academic_year_id) : '',
  )
  const [selectedTermId, setSelectedTermId] = useState(
    offering?.academic_term_id ? String(offering.academic_term_id) : '',
  )
  const [selectedCourseId, setSelectedCourseId] = useState(
    offering?.course.id ? String(offering.course.id) : '',
  )
  const [selectedClassGroupId, setSelectedClassGroupId] = useState(
    offering?.class_group.id ? String(offering.class_group.id) : '',
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const submissionInProgress = useRef(false)

  const yearOptions = years.data?.academic_years ?? []

  const selectedYear =
    yearOptions.find((year) => String(year.id) === selectedYearId) ??
    (selectedYearId
      ? yearOptions.find(
          (year) => year.name === offering?.academic_year,
        )
      : (yearOptions.find((year) => year.is_current) ?? yearOptions[0]))
  const terms = useAcademicYearTerms(selectedYear?.id ?? null)
  const termOptions = terms.data?.academic_terms ?? []
  const lookupError =
    years.error ?? terms.error ?? courses.error ?? classGroups.error
  const lookupsLoading =
    years.isLoading ||
    (selectedYear !== undefined && terms.isLoading) ||
    courses.isLoading ||
    classGroups.isLoading
  const lookupsAvailable =
    yearOptions.length > 0 &&
    (courses.data?.course.length ?? 0) > 0 &&
    (classGroups.data?.data.length ?? 0) > 0
  const showCurrentCourse =
    offering?.course.id !== null &&
    offering?.course.id !== undefined &&
    !(courses.data?.course ?? []).some(
      (course) => course.id === offering.course.id,
    )
  const showCurrentClassGroup =
    offering?.class_group.id !== null &&
    offering?.class_group.id !== undefined &&
    !(classGroups.data?.data ?? []).some(
      (classGroup) => classGroup.id === offering.class_group.id,
    )

  function retryLookups(): void {
    if (years.error) {
      years.retry()
    }
    if (terms.error) {
      terms.retry()
    }
    if (courses.error) {
      courses.retry()
    }
    if (classGroups.error) {
      classGroups.retry()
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

    const formData = new FormData(event.currentTarget)
    const yearId = Number(formData.get('academic_year_id') ?? 0)
    const year = yearOptions.find((option) => option.id === yearId)

    if (!year) {
      setFormError('Select an academic year before saving.')
      return
    }

    const termId = String(formData.get('academic_term_id') ?? '').trim()
    const term = termId
      ? termOptions.find((option) => String(option.id) === termId)
      : undefined
    const input: CourseOfferingInput = {
      course_id: Number(formData.get('course_id') ?? 0),
      class_group_id: Number(formData.get('class_group_id') ?? 0),
      academic_year_id: year.id,
      academic_year: year.name,
      status: readStatus(formData.get('status')),
      term: term?.name ?? null,
    }

    if (term) {
      input.academic_term_id = term.id
    }

    submissionInProgress.current = true
    setIsSubmitting(true)

    try {
      if (offering) {
        await updateCourseOffering(offering.id, input)
      } else {
        await createCourseOffering(input)
      }
      onSaved(
        isEditing
          ? 'Course offering updated successfully.'
          : 'Course offering created successfully.',
      )
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(error.validationErrors)
      }
      setFormError(
        error instanceof Error
          ? error.message
          : 'The course offering could not be saved. Please try again.',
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
            id="course-offering-form-title"
          >
            {isEditing ? 'Edit course offering' : 'Create course offering'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {isEditing
              ? 'Update the course, class group, academic period, or status.'
              : 'Schedule an existing course for a class group and academic period.'}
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

      {years.data && yearOptions.length === 0 && (
        <Alert className="mb-5" tone="warning">
          No academic years are available. An administrator must create one
          before a course offering can be added.
        </Alert>
      )}

      {formError && (
        <Alert className="mb-5" tone="error">
          {formError}
        </Alert>
      )}

      <form
        aria-busy={isSubmitting}
        aria-labelledby="course-offering-form-title"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        onSubmit={handleSubmit}
      >
        <fieldset disabled={isSubmitting} className="contents">
          <FormField
            error={fieldError('course_id')}
            htmlFor="course-offering-course"
            label="Course"
          >
            <Select
              disabled={courses.isLoading}
              id="course-offering-course"
              invalid={Boolean(fieldError('course_id'))}
              name="course_id"
              onChange={(event) =>
                setSelectedCourseId(event.currentTarget.value)
              }
              required
              value={selectedCourseId}
            >
              <option value="" disabled>
                {courses.isLoading ? 'Loading courses…' : 'Select a course'}
              </option>
              {showCurrentCourse && (
                <option value={offering?.course.id ?? ''}>
                  {offering?.course.title ?? 'Current course'} (current)
                </option>
              )}
              {courses.data?.course.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title} ({course.code})
                </option>
              ))}
            </Select>
          </FormField>

          <FormField
            error={fieldError('class_group_id')}
            htmlFor="course-offering-class-group"
            label="Class group"
          >
            <Select
              disabled={classGroups.isLoading}
              id="course-offering-class-group"
              invalid={Boolean(fieldError('class_group_id'))}
              name="class_group_id"
              onChange={(event) =>
                setSelectedClassGroupId(event.currentTarget.value)
              }
              required
              value={selectedClassGroupId}
            >
              <option value="" disabled>
                {classGroups.isLoading
                  ? 'Loading class groups…'
                  : 'Select a class group'}
              </option>
              {showCurrentClassGroup && (
                <option value={offering?.class_group.id ?? ''}>
                  {offering?.class_group.name ?? 'Current class group'}{' '}
                  (current)
                </option>
              )}
              {classGroups.data?.data.map((classGroup) => (
                <option key={classGroup.id} value={classGroup.id}>
                  {classGroup.name} ({classGroup.code})
                </option>
              ))}
            </Select>
          </FormField>

          <FormField
            error={fieldError('status')}
            htmlFor="course-offering-status"
            label="Status"
          >
            <Select
              defaultValue={
                offering?.status === 'inactive' ? 'inactive' : 'active'
              }
              id="course-offering-status"
              invalid={Boolean(fieldError('status'))}
              name="status"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </FormField>

          <FormField
            error={fieldError('academic_year_id')}
            htmlFor="course-offering-academic-year"
            label="Academic year"
          >
            <Select
              disabled={lookupsLoading}
              id="course-offering-academic-year"
              invalid={Boolean(fieldError('academic_year_id'))}
              name="academic_year_id"
              onChange={(event) => {
                setSelectedYearId(event.currentTarget.value)
                setSelectedTermId('')
              }}
              required
              value={selectedYear ? String(selectedYear.id) : ''}
            >
              <option value="" disabled>
                {years.isLoading
                  ? 'Loading academic years…'
                  : 'Select an academic year'}
              </option>
              {yearOptions.map((year) => (
                <option key={year.id} value={year.id}>
                  {year.name}
                  {year.is_current ? ' (current)' : ''}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField
            error={fieldError('academic_term_id')}
            htmlFor="course-offering-academic-term"
            label="Academic term"
          >
            <Select
              disabled={!selectedYear || terms.isLoading || Boolean(terms.error)}
              id="course-offering-academic-term"
              invalid={Boolean(fieldError('academic_term_id'))}
              name="academic_term_id"
              onChange={(event) => setSelectedTermId(event.currentTarget.value)}
              value={selectedTermId}
            >
              <option value="">No term</option>
              {termOptions.map((term) => (
                <option key={term.id} value={term.id}>
                  {term.name}
                  {term.is_current ? ' (current)' : ''}
                </option>
              ))}
            </Select>
          </FormField>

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
                  ? 'Update course offering'
                  : 'Create course offering'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={onCancel}
            >
              Cancel
            </Button>
          </div>
        </fieldset>
      </form>
    </Card>
  )
}
