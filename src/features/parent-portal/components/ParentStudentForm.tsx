import { type FormEvent, useRef, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { Alert } from '../../../components/ui/Feedback'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import type { ParentStudentCreateInput } from '../types'
import { PARENT_STUDENT_GENDER_OPTIONS } from '../utils'

interface ParentStudentFormProps {
  initialValues: Partial<ParentStudentCreateInput>
  isSubmitting: boolean
  error: string | null
  fieldErrors: Record<string, string[]>
  onSubmit: (formData: FormData) => Promise<void>
  onResetError: () => void
  submitLabel: string
}

export function ParentStudentForm({
  initialValues,
  isSubmitting,
  error,
  fieldErrors,
  onSubmit,
  onResetError,
  submitLabel,
}: ParentStudentFormProps) {
  const [values, setValues] = useState<ParentStudentCreateInput>({
    name: initialValues.name ?? '',
    email: initialValues.email ?? '',
    phone: initialValues.phone ?? null,
    gender: initialValues.gender ?? null,
    date_of_birth: initialValues.date_of_birth ?? null,
    place_of_birth: initialValues.place_of_birth ?? null,
    nationality: initialValues.nationality ?? null,
    religion: initialValues.religion ?? null,
    current_address: initialValues.current_address ?? null,
    province: initialValues.province ?? null,
    district: initialValues.district ?? null,
    commune: initialValues.commune ?? null,
    village: initialValues.village ?? null,
    street_address: initialValues.street_address ?? null,
    previous_address: initialValues.previous_address ?? null,
    photo: null,
  })
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const submissionInProgress = useRef(false)

  function fieldError(field: string): string | undefined {
    return fieldErrors[field]?.join(' ')
  }

  function updateValue(field: keyof ParentStudentCreateInput, value: string): void {
    setValues((current) => ({ ...current, [field]: value }))
    onResetError()
  }

  function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>): void {
    const file = event.currentTarget.files?.[0] ?? null
    setValues((current) => ({ ...current, photo: file }))

    if (file) {
      const url = URL.createObjectURL(file)
      setPhotoPreview(url)
      onResetError()
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()

    if (submissionInProgress.current) {
      return
    }

    const formData = new FormData()
    formData.append('name', values.name.trim())
    formData.append('email', values.email.trim())

    if (values.phone) {
      formData.append('phone', values.phone.trim())
    }
    if (values.gender) {
      formData.append('gender', values.gender)
    }
    if (values.date_of_birth) {
      formData.append('date_of_birth', values.date_of_birth)
    }
    if (values.place_of_birth) {
      formData.append('place_of_birth', values.place_of_birth.trim())
    }
    if (values.nationality) {
      formData.append('nationality', values.nationality.trim())
    }
    if (values.religion) {
      formData.append('religion', values.religion.trim())
    }
    if (values.current_address) {
      formData.append('current_address', values.current_address.trim())
    }
    if (values.province) {
      formData.append('province', values.province.trim())
    }
    if (values.district) {
      formData.append('district', values.district.trim())
    }
    if (values.commune) {
      formData.append('commune', values.commune.trim())
    }
    if (values.village) {
      formData.append('village', values.village.trim())
    }
    if (values.street_address) {
      formData.append('street_address', values.street_address.trim())
    }
    if (values.previous_address) {
      formData.append('previous_address', values.previous_address.trim())
    }
    if (values.photo) {
      formData.append('photo', values.photo)
    }

    submissionInProgress.current = true
    await onSubmit(formData)
    submissionInProgress.current = false
  }

  return (
    <form
      aria-busy={isSubmitting}
      className="space-y-5"
      noValidate
      onSubmit={handleSubmit}
    >
      {error && (
        <Alert className="mb-4" tone="error">
          {error}
        </Alert>
      )}

      <fieldset className="contents" disabled={isSubmitting}>
        <FormField
          error={fieldError('name')}
          htmlFor="parent-student-name"
          label="Full name"
        >
          <Input
            id="parent-student-name"
            invalid={Boolean(fieldError('name'))}
            value={values.name ?? ''}
            onChange={(event) => updateValue('name', event.currentTarget.value)}
          />
        </FormField>

        <FormField
          error={fieldError('email')}
          htmlFor="parent-student-email"
          label="Email address"
        >
          <Input
            id="parent-student-email"
            type="email"
            invalid={Boolean(fieldError('email'))}
            value={values.email ?? ''}
            onChange={(event) => updateValue('email', event.currentTarget.value)}
          />
        </FormField>

        <FormField
          error={fieldError('phone')}
          htmlFor="parent-student-phone"
          label="Phone number"
        >
          <Input
            id="parent-student-phone"
            type="tel"
            invalid={Boolean(fieldError('phone'))}
            value={values.phone ?? ''}
            onChange={(event) => updateValue('phone', event.currentTarget.value)}
          />
        </FormField>

        <FormField
          error={fieldError('gender')}
          htmlFor="parent-student-gender"
          label="Gender"
        >
          <Select
            id="parent-student-gender"
            invalid={Boolean(fieldError('gender'))}
            value={values.gender ?? ''}
            onChange={(event) => updateValue('gender', event.currentTarget.value)}
          >
            <option value="">Select gender</option>
            {PARENT_STUDENT_GENDER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField
          error={fieldError('date_of_birth')}
          htmlFor="parent-student-date-of-birth"
          label="Date of birth"
        >
          <Input
            id="parent-student-date-of-birth"
            type="date"
            invalid={Boolean(fieldError('date_of_birth'))}
            value={values.date_of_birth ?? ''}
            onChange={(event) =>
              updateValue('date_of_birth', event.currentTarget.value)
            }
          />
        </FormField>

        <FormField
          error={fieldError('place_of_birth')}
          htmlFor="parent-student-place-of-birth"
          label="Place of birth"
        >
          <Input
            id="parent-student-place-of-birth"
            invalid={Boolean(fieldError('place_of_birth'))}
            value={values.place_of_birth ?? ''}
            onChange={(event) =>
              updateValue('place_of_birth', event.currentTarget.value)
            }
          />
        </FormField>

        <FormField
          error={fieldError('nationality')}
          htmlFor="parent-student-nationality"
          label="Nationality"
        >
          <Input
            id="parent-student-nationality"
            invalid={Boolean(fieldError('nationality'))}
            value={values.nationality ?? ''}
            onChange={(event) =>
              updateValue('nationality', event.currentTarget.value)
            }
          />
        </FormField>

        <FormField
          error={fieldError('religion')}
          htmlFor="parent-student-religion"
          label="Religion"
        >
          <Input
            id="parent-student-religion"
            invalid={Boolean(fieldError('religion'))}
            value={values.religion ?? ''}
            onChange={(event) =>
              updateValue('religion', event.currentTarget.value)
            }
          />
        </FormField>

        <FormField
          error={fieldError('current_address')}
          htmlFor="parent-student-current-address"
          label="Current address"
        >
          <Input
            id="parent-student-current-address"
            invalid={Boolean(fieldError('current_address'))}
            value={values.current_address ?? ''}
            onChange={(event) =>
              updateValue('current_address', event.currentTarget.value)
            }
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            error={fieldError('province')}
            htmlFor="parent-student-province"
            label="Province"
          >
            <Input
              id="parent-student-province"
              invalid={Boolean(fieldError('province'))}
              value={values.province ?? ''}
              onChange={(event) =>
                updateValue('province', event.currentTarget.value)
              }
            />
          </FormField>

          <FormField
            error={fieldError('district')}
            htmlFor="parent-student-district"
            label="District"
          >
            <Input
              id="parent-student-district"
              invalid={Boolean(fieldError('district'))}
              value={values.district ?? ''}
              onChange={(event) =>
                updateValue('district', event.currentTarget.value)
              }
            />
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            error={fieldError('commune')}
            htmlFor="parent-student-commune"
            label="Commune"
          >
            <Input
              id="parent-student-commune"
              invalid={Boolean(fieldError('commune'))}
              value={values.commune ?? ''}
              onChange={(event) =>
                updateValue('commune', event.currentTarget.value)
              }
            />
          </FormField>

          <FormField
            error={fieldError('village')}
            htmlFor="parent-student-village"
            label="Village"
          >
            <Input
              id="parent-student-village"
              invalid={Boolean(fieldError('village'))}
              value={values.village ?? ''}
              onChange={(event) =>
                updateValue('village', event.currentTarget.value)
              }
            />
          </FormField>
        </div>

        <FormField
          error={fieldError('street_address')}
          htmlFor="parent-student-street-address"
          label="Street address"
        >
          <Input
            id="parent-student-street-address"
            invalid={Boolean(fieldError('street_address'))}
            value={values.street_address ?? ''}
            onChange={(event) =>
              updateValue('street_address', event.currentTarget.value)
            }
          />
        </FormField>

        <FormField
          error={fieldError('previous_address')}
          htmlFor="parent-student-previous-address"
          label="Previous address"
        >
          <Input
            id="parent-student-previous-address"
            invalid={Boolean(fieldError('previous_address'))}
            value={values.previous_address ?? ''}
            onChange={(event) =>
              updateValue('previous_address', event.currentTarget.value)
            }
          />
        </FormField>

        <FormField
          error={fieldError('photo')}
          htmlFor="parent-student-photo"
          label="Photo"
          helperText="Optional. Must be an image no larger than 2 MB."
        >
          <input
            accept="image/*"
            id="parent-student-photo"
            onChange={handlePhotoChange}
            type="file"
          />
          {photoPreview && (
            <img
              alt="Photo preview"
              className="mt-3 block max-h-32 rounded-md border border-line"
              src={photoPreview}
            />
          )}
        </FormField>
      </fieldset>

      <div className="flex flex-wrap justify-end gap-3 border-t border-line pt-4">
        <Button disabled={isSubmitting} type="button" variant="secondary">
          Cancel
        </Button>
        <Button
          disabled={isSubmitting}
          loading={isSubmitting}
          type="submit"
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
