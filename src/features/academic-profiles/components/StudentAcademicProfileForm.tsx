import { useState } from 'react'
import { Alert } from '../../../components/ui/Feedback'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { useStudentAcademicProfile } from '../hooks/useStudentAcademicProfile'
import type { StudentAcademicProfileData } from '../types'
import { STUDENT_TYPE_OPTIONS, getStudentTypeLabel } from '../academic-profile-utils'

interface StudentAcademicProfileFormProps {
  profile: StudentAcademicProfileData | null | undefined
  onCancel: () => void
  onSaved: (message: string) => Promise<void>
}

export function StudentAcademicProfileForm({
  profile,
  onCancel,
  onSaved,
}: StudentAcademicProfileFormProps) {
  const [values, setValues] = useState<{
    admission_date: string
    student_type: string
    graduation_date: string
  }>(() => getAcademicProfileFormValues(profile))
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  function fieldError(field: string): string | undefined {
    return formError
  }

  async function handleSubmit(event: Event): Promise<void> {
    event.preventDefault()
    if (isSubmitting.current) {
      return
    }

    setFormError(null)
    setFieldErrors({})
    isSubmitting.current = true
    setIsSubmitting(true)

    try {
      await updateStudentAcademicProfile(profile?.student_id ?? 0, {
        admission_date: values.admission_date,
        student_type: values.student_type,
        graduation_date: values.graduation_date,
      })
      onSaved('Academic profile updated successfully.')
    } catch (error: any) {
      if (error instanceof Error) {
        setFormError(error.message)
      } else {
        setFormError('The academic profile could not be saved. Please try again.')
      }
    } finally {
      isSubmitting.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="mb-6 p-4 sm:p-5">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2
            className="text-lg font-semibold text-ink"
            id="student-academic-profile-form-title"
          >
            Edit academic profile
          </h2>
          <p className="mt-1 text-sm text-muted">
            Update admission date, student type, and graduation date.
          </p>
        </div>
        <Button
          disabled={isSubmitting}
          onClick={onCancel}
          size="sm"
          type="button"
          variant="ghost"
        >
          Close
        </Button>
      </div>

      {formError && (
        <Alert className="mb-5" tone="error">
          {formError}
        </Alert>
      )}

      <form
        aria-busy={isSubmitting}
        aria-labelledby="student-academic-profile-form-title"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        onSubmit={handleSubmit}
      >
        <fieldset className="contents" disabled={isSubmitting}>

          <div className="sm:col-span-2 xl:col-span-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">
              Admission information
            </h3>
          </div>

          <FormField
            error={fieldError('admission_date')}
            htmlFor="student-academic-profile-admission-date"
            label="Admission Date"
          >
            <Input
              autoComplete="off"
              id="student-academic-profile-admission-date"
              invalid={Boolean(fieldError('admission_date'))}
              name="admission_date"
              value={values.admission_date}
              onChange={(event) =>
                setValues((current) => ({ ...current, admission_date: event.target.value }))
              }
              type="date"
            />
          </FormField>

          <FormField
            error={fieldError('student_type')}
            htmlFor="student-academic-profile-student-type"
            label="Student Type"
          >
            <Select
              id="student-academic-profile-student-type"
              invalid={Boolean(fieldError('student_type'))}
              name="student_type"
              value={values.student_type}
              onChange={(event) =>
                setValues((current) => ({ ...current, student_type: event.target.value }))
              }
            >
              <option value="">Not specified</option>
              {STUDENT_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FormField>

          <div className="sm:col-span-2 xl:col-span-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">
              Graduation information
            </h3>
          </div>

          <FormField
            error={fieldError('graduation_date')}
            htmlFor="student-academic-profile-graduation-date"
            label="Graduation Date"
          >
            <Input
              autoComplete="off"
              id="student-academic-profile-graduation-date"
              invalid={Boolean(fieldError('graduation_date'))}
              name="graduation_date"
              value={values.graduation_date}
              onChange={(event) =>
                setValues((current) => ({ ...current, graduation_date: event.target.value }))
              }
              type="date"
            />
          </FormField>

        </fieldset>

        <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:justify-end xl:col-span-3">
          <Button
            disabled={isSubmitting}
            onClick={onCancel}
            type="button"
            variant="secondary"
          >
            Cancel
          </Button>
          <Button loading={isSubmitting} type="submit">
            Save academic profile
          </Button>
        </div>
      </form>
    </Card>
  )
}
