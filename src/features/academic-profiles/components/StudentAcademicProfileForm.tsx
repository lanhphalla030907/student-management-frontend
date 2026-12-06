import { type FormEvent, useRef, useState } from 'react'
import { Alert } from '../../../components/ui/Feedback'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { ApiError } from '../../../lib/api-client'
import {
  buildUpdateAcademicProfileInput,
  getAcademicProfileErrorMessage,
  getAcademicProfileFormValues,
  isStudentType,
  STUDENT_TYPE_OPTIONS,
} from '../academic-profile-utils'
import { useUpdateStudentAcademicProfile } from '../hooks/useUpdateStudentAcademicProfile'
import type {
  StudentAcademicProfileData,
  UpdateStudentAcademicProfileFormValues,
} from '../types'

interface StudentAcademicProfileFormProps {
  profile: StudentAcademicProfileData
  onCancel: () => void
  onSaved: (profile: StudentAcademicProfileData) => void
}

export function StudentAcademicProfileForm({
  profile,
  onCancel,
  onSaved,
}: StudentAcademicProfileFormProps) {
  const [values, setValues] =
    useState<UpdateStudentAcademicProfileFormValues>(() =>
      getAcademicProfileFormValues(profile),
    )
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const submissionInProgress = useRef(false)
  const { mutate, isPending, reset } = useUpdateStudentAcademicProfile(
    profile.student_id,
  )

  function fieldError(field: string): string | undefined {
    return fieldErrors[field]?.join(' ')
  }

  function updateField<K extends keyof UpdateStudentAcademicProfileFormValues>(
    field: K,
    value: UpdateStudentAcademicProfileFormValues[K],
  ): void {
    setValues((current) => ({ ...current, [field]: value }))
    setFormError(null)
    setFieldErrors((current) => {
      if (Object.keys(current).length === 0) {
        return current
      }

      return {}
    })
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
    reset()
    submissionInProgress.current = true

    try {
      const updatedProfile = await mutate(
        buildUpdateAcademicProfileInput(values),
      )
      onSaved(updatedProfile)
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(error.validationErrors)
      }
      setFormError(
        getAcademicProfileErrorMessage(
          error,
          'The academic profile could not be saved. Please try again.',
        ),
      )
    } finally {
      submissionInProgress.current = false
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
            Update admission date, student type, and graduation date. Derived
            academic and enrollment fields are read-only.
          </p>
        </div>
        <Button
          disabled={isPending}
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
        aria-busy={isPending}
        aria-labelledby="student-academic-profile-form-title"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        onSubmit={handleSubmit}
      >
        <fieldset className="contents" disabled={isPending}>
          <div className="sm:col-span-2 xl:col-span-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">
              Admission information
            </h3>
          </div>

          <FormField
            helperText="Read-only. Update the admission number from the student profile."
            htmlFor="student-academic-profile-admission-number"
            label="Admission Number"
          >
            <Input
              disabled
              id="student-academic-profile-admission-number"
              name="admission_number"
              placeholder="Not provided"
              value={profile.admission_number ?? ''}
            />
          </FormField>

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
              type="date"
              value={values.admission_date}
              onChange={(event) =>
                updateField('admission_date', event.target.value)
              }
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
              onChange={(event) => {
                const nextType = event.target.value
                updateField(
                  'student_type',
                  isStudentType(nextType) ? nextType : '',
                )
              }}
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
              type="date"
              value={values.graduation_date}
              onChange={(event) =>
                updateField('graduation_date', event.target.value)
              }
            />
          </FormField>
        </fieldset>

        <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:justify-end xl:col-span-3">
          <Button
            disabled={isPending}
            onClick={onCancel}
            type="button"
            variant="secondary"
          >
            Cancel
          </Button>
          <Button loading={isPending} type="submit">
            Save academic profile
          </Button>
        </div>
      </form>
    </Card>
  )
}
