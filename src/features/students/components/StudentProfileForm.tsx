import { type FormEvent, useRef, useState } from 'react'
import { Alert } from '../../../components/ui/Feedback'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { ApiError } from '../../../lib/api-client'
import {
  buildStudentProfileUpdateInput,
  getStudentProfileFormValues,
  isStudentGender,
  STUDENT_GENDER_OPTIONS,
} from '../student-profile-utils'
import { updateStudent } from '../students-api'
import type {
  StudentDetail,
  StudentProfileFormValues,
} from '../types'

interface StudentProfileFormProps {
  student: StudentDetail
  onCancel: () => void
  onSaved: (message: string) => void
}

function textareaClassName(invalid: boolean): string {
  return `min-h-24 w-full rounded-control border bg-surface px-3 py-2 text-sm text-ink transition placeholder:text-muted/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted ${
    invalid
      ? 'border-danger-600 focus-visible:border-danger-600 focus-visible:ring-danger-100'
      : 'border-line'
  }`
}

export function StudentProfileForm({
  student,
  onCancel,
  onSaved,
}: StudentProfileFormProps) {
  const [values, setValues] = useState<StudentProfileFormValues>(() =>
    getStudentProfileFormValues(student),
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const submissionInProgress = useRef(false)

  function fieldError(field: string): string | undefined {
    return fieldErrors[field]?.join(' ')
  }

  function updateField<K extends keyof StudentProfileFormValues>(
    field: K,
    value: StudentProfileFormValues[K],
  ): void {
    setValues((current) => ({ ...current, [field]: value }))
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
    submissionInProgress.current = true
    setIsSubmitting(true)

    try {
      await updateStudent(student.id, buildStudentProfileUpdateInput(values))
      onSaved('Student profile updated successfully.')
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(error.validationErrors)
      }
      setFormError(
        error instanceof Error
          ? error.message
          : 'The student profile could not be saved. Please try again.',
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
            id="student-profile-form-title"
          >
            Edit student profile
          </h2>
          <p className="mt-1 text-sm text-muted">
            Update personal and contact information. Family, emergency contact,
            and academic records are managed separately.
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
        aria-labelledby="student-profile-form-title"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        onSubmit={handleSubmit}
      >
        <fieldset className="contents" disabled={isSubmitting}>
          <div className="sm:col-span-2 xl:col-span-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">
              Personal information
            </h3>
          </div>

          <FormField
            error={fieldError('student_code')}
            htmlFor="student-profile-student-code"
            label="Student code"
          >
            <Input
              autoComplete="off"
              id="student-profile-student-code"
              invalid={Boolean(fieldError('student_code'))}
              name="student_code"
              value={values.student_code}
              onChange={(event) =>
                updateField('student_code', event.target.value)
              }
            />
          </FormField>

          <FormField
            error={fieldError('name')}
            htmlFor="student-profile-english-name"
            label="English full name"
          >
            <Input
              autoComplete="name"
              id="student-profile-english-name"
              invalid={Boolean(fieldError('name'))}
              name="name"
              required
              value={values.name}
              onChange={(event) => updateField('name', event.target.value)}
            />
          </FormField>

          <FormField
            error={fieldError('khmer_name')}
            htmlFor="student-profile-khmer-name"
            label="Khmer full name"
          >
            <Input
              autoComplete="off"
              id="student-profile-khmer-name"
              invalid={Boolean(fieldError('khmer_name'))}
              lang="km"
              name="khmer_name"
              value={values.khmer_name}
              onChange={(event) =>
                updateField('khmer_name', event.target.value)
              }
            />
          </FormField>

          <FormField
            error={fieldError('gender')}
            htmlFor="student-profile-gender"
            label="Gender"
          >
            <Select
              id="student-profile-gender"
              invalid={Boolean(fieldError('gender'))}
              name="gender"
              value={values.gender}
              onChange={(event) => {
                const nextGender = event.target.value
                updateField(
                  'gender',
                  isStudentGender(nextGender) ? nextGender : '',
                )
              }}
            >
              <option value="">Not specified</option>
              {STUDENT_GENDER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField
            error={fieldError('date_of_birth')}
            htmlFor="student-profile-date-of-birth"
            label="Date of birth"
          >
            <Input
              id="student-profile-date-of-birth"
              invalid={Boolean(fieldError('date_of_birth'))}
              name="date_of_birth"
              type="date"
              value={values.date_of_birth}
              onChange={(event) =>
                updateField('date_of_birth', event.target.value)
              }
            />
          </FormField>

          <FormField
            error={fieldError('place_of_birth')}
            htmlFor="student-profile-place-of-birth"
            label="Place of birth"
          >
            <Input
              autoComplete="off"
              id="student-profile-place-of-birth"
              invalid={Boolean(fieldError('place_of_birth'))}
              name="place_of_birth"
              value={values.place_of_birth}
              onChange={(event) =>
                updateField('place_of_birth', event.target.value)
              }
            />
          </FormField>

          <FormField
            error={fieldError('nationality')}
            htmlFor="student-profile-nationality"
            label="Nationality"
          >
            <Input
              autoComplete="country-name"
              id="student-profile-nationality"
              invalid={Boolean(fieldError('nationality'))}
              name="nationality"
              value={values.nationality}
              onChange={(event) =>
                updateField('nationality', event.target.value)
              }
            />
          </FormField>

          <FormField
            error={fieldError('religion')}
            helperText="Optional"
            htmlFor="student-profile-religion"
            label="Religion"
          >
            <Input
              autoComplete="off"
              id="student-profile-religion"
              invalid={Boolean(fieldError('religion'))}
              name="religion"
              value={values.religion}
              onChange={(event) =>
                updateField('religion', event.target.value)
              }
            />
          </FormField>

          <FormField
            error={fieldError('national_id_number')}
            helperText="Admin only. This is not included in student lists."
            htmlFor="student-profile-national-id"
            label="National ID / Birth certificate number"
          >
            <Input
              autoComplete="off"
              id="student-profile-national-id"
              invalid={Boolean(fieldError('national_id_number'))}
              name="national_id_number"
              value={values.national_id_number}
              onChange={(event) =>
                updateField('national_id_number', event.target.value)
              }
            />
          </FormField>

          <div className="sm:col-span-2 xl:col-span-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">
              Contact information
            </h3>
          </div>

          <FormField
            error={fieldError('email')}
            htmlFor="student-profile-email"
            label="Email"
          >
            <Input
              autoComplete="email"
              id="student-profile-email"
              invalid={Boolean(fieldError('email'))}
              name="email"
              required
              type="email"
              value={values.email}
              onChange={(event) => updateField('email', event.target.value)}
            />
          </FormField>

          <FormField
            error={fieldError('phone')}
            htmlFor="student-profile-phone"
            label="Phone number"
          >
            <Input
              autoComplete="tel"
              id="student-profile-phone"
              invalid={Boolean(fieldError('phone'))}
              name="phone"
              type="tel"
              value={values.phone}
              onChange={(event) => updateField('phone', event.target.value)}
            />
          </FormField>

          <div className="space-y-1.5 sm:col-span-2 xl:col-span-3">
            <FormField
              error={fieldError('current_address')}
              htmlFor="student-profile-current-address"
              label="Current address"
            >
              <textarea
                aria-invalid={Boolean(fieldError('current_address')) || undefined}
                className={textareaClassName(
                  Boolean(fieldError('current_address')),
                )}
                id="student-profile-current-address"
                name="current_address"
                rows={2}
                value={values.current_address}
                onChange={(event) =>
                  updateField('current_address', event.target.value)
                }
              />
            </FormField>
          </div>

          <FormField
            error={fieldError('province')}
            htmlFor="student-profile-province"
            label="Province / city"
          >
            <Input
              autoComplete="address-level1"
              id="student-profile-province"
              invalid={Boolean(fieldError('province'))}
              name="province"
              value={values.province}
              onChange={(event) => updateField('province', event.target.value)}
            />
          </FormField>

          <FormField
            error={fieldError('district')}
            htmlFor="student-profile-district"
            label="District / khan"
          >
            <Input
              autoComplete="address-level2"
              id="student-profile-district"
              invalid={Boolean(fieldError('district'))}
              name="district"
              value={values.district}
              onChange={(event) => updateField('district', event.target.value)}
            />
          </FormField>

          <FormField
            error={fieldError('commune')}
            htmlFor="student-profile-commune"
            label="Commune / sangkat"
          >
            <Input
              autoComplete="address-level3"
              id="student-profile-commune"
              invalid={Boolean(fieldError('commune'))}
              name="commune"
              value={values.commune}
              onChange={(event) => updateField('commune', event.target.value)}
            />
          </FormField>

          <FormField
            error={fieldError('village')}
            htmlFor="student-profile-village"
            label="Village"
          >
            <Input
              autoComplete="off"
              id="student-profile-village"
              invalid={Boolean(fieldError('village'))}
              name="village"
              value={values.village}
              onChange={(event) => updateField('village', event.target.value)}
            />
          </FormField>

          <FormField
            error={fieldError('street_address')}
            htmlFor="student-profile-street-address"
            label="Street / house number"
          >
            <Input
              autoComplete="street-address"
              id="student-profile-street-address"
              invalid={Boolean(fieldError('street_address'))}
              name="street_address"
              value={values.street_address}
              onChange={(event) =>
                updateField('street_address', event.target.value)
              }
            />
          </FormField>

          <div className="space-y-1.5 sm:col-span-2 xl:col-span-3">
            <FormField
              error={fieldError('previous_address')}
              helperText="Optional"
              htmlFor="student-profile-previous-address"
              label="Previous address"
            >
              <textarea
                aria-invalid={Boolean(fieldError('previous_address')) || undefined}
                className={textareaClassName(
                  Boolean(fieldError('previous_address')),
                )}
                id="student-profile-previous-address"
                name="previous_address"
                rows={2}
                value={values.previous_address}
                onChange={(event) =>
                  updateField('previous_address', event.target.value)
                }
              />
            </FormField>
          </div>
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
            Save profile
          </Button>
        </div>
      </form>
    </Card>
  )
}
