import { type FormEvent, useRef, useState } from 'react'
import { Alert } from '../../../components/ui/Feedback'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { ApiError } from '../../../lib/api-client'
import { createTeacher, updateTeacher } from '../teachers-api'
import type {
  CreateTeacherInput,
  Teacher,
  TeacherStatus,
  UpdateTeacherInput,
} from '../types'

interface TeacherFormProps {
  teacher?: Teacher | null
  onCancel: () => void
  onSaved: (message: string) => void
}

function readStatus(value: string): TeacherStatus {
  return value === 'on_leave' || value === 'terminated' ? value : 'active'
}

export function TeacherForm({
  teacher = null,
  onCancel,
  onSaved,
}: TeacherFormProps) {
  const isEditing = teacher !== null
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const submissionInProgress = useRef(false)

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
    const employeeId = String(formData.get('employee_id') ?? '').trim()
    const firstName = String(formData.get('first_name') ?? '').trim()
    const lastName = String(formData.get('last_name') ?? '').trim()
    const email = String(formData.get('email') ?? '').trim()
    const hireDate = String(formData.get('hire_date') ?? '')
    const status = readStatus(String(formData.get('status') ?? ''))
    const userId = String(formData.get('user_id') ?? '').trim()
    const phone = String(formData.get('phone') ?? '').trim()
    const gender = String(formData.get('gender') ?? '').trim()
    const dateOfBirth = String(formData.get('date_of_birth') ?? '')
    const address = String(formData.get('address') ?? '').trim()

    submissionInProgress.current = true
    setIsSubmitting(true)

    try {
      if (teacher) {
        const input: UpdateTeacherInput = {
          user_id: userId ? Number(userId) : null,
          employee_id: employeeId,
          first_name: firstName,
          last_name: lastName,
          email,
          hire_date: hireDate,
          status,
          phone: phone || null,
          gender: gender || null,
          date_of_birth: dateOfBirth || null,
          address: address || null,
        }
        await updateTeacher(teacher.id, input)
        onSaved('Teacher updated successfully.')
      } else {
        const input: CreateTeacherInput = {
          employee_id: employeeId,
          first_name: firstName,
          last_name: lastName,
          email,
          hire_date: hireDate,
          status,
        }

        if (userId) {
          input.user_id = Number(userId)
        }
        if (phone) {
          input.phone = phone
        }
        if (gender) {
          input.gender = gender
        }
        if (dateOfBirth) {
          input.date_of_birth = dateOfBirth
        }
        if (address) {
          input.address = address
        }

        await createTeacher(input)
        onSaved('Teacher created successfully.')
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(error.validationErrors)
      }
      setFormError(
        error instanceof Error
          ? error.message
          : 'The teacher could not be saved. Please try again.',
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
            id="teacher-form-title"
          >
            {isEditing ? 'Edit teacher' : 'Create teacher'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {isEditing
              ? 'Update the teacher profile and linked user details.'
              : 'Add a teacher profile. This does not create a login account.'}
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

      {formError && (
        <Alert className="mb-5" tone="error">
          {formError}
        </Alert>
      )}

      <form
        aria-busy={isSubmitting}
        aria-labelledby="teacher-form-title"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        onSubmit={handleSubmit}
      >
        <fieldset disabled={isSubmitting} className="contents">
          <FormField
            error={fieldError('employee_id')}
            htmlFor="teacher-form-employee-id"
            label="Employee ID"
          >
            <Input
              autoComplete="off"
              defaultValue={teacher?.employee_id ?? ''}
              id="teacher-form-employee-id"
              invalid={Boolean(fieldError('employee_id'))}
              name="employee_id"
              required
            />
          </FormField>
          <FormField
            error={fieldError('first_name')}
            htmlFor="teacher-form-first-name"
            label="First name"
          >
            <Input
              autoComplete="given-name"
              defaultValue={teacher?.first_name ?? ''}
              id="teacher-form-first-name"
              invalid={Boolean(fieldError('first_name'))}
              name="first_name"
              required
            />
          </FormField>
          <FormField
            error={fieldError('last_name')}
            htmlFor="teacher-form-last-name"
            label="Last name"
          >
            <Input
              autoComplete="family-name"
              defaultValue={teacher?.last_name ?? ''}
              id="teacher-form-last-name"
              invalid={Boolean(fieldError('last_name'))}
              name="last_name"
              required
            />
          </FormField>
          <FormField
            error={fieldError('email')}
            htmlFor="teacher-form-email"
            label="Email"
          >
            <Input
              autoComplete="email"
              defaultValue={teacher?.email ?? ''}
              id="teacher-form-email"
              invalid={Boolean(fieldError('email'))}
              name="email"
              required
              type="email"
            />
          </FormField>
          <FormField
            error={fieldError('hire_date')}
            htmlFor="teacher-form-hire-date"
            label="Hire date"
          >
            <Input
              defaultValue={teacher?.hire_date ?? ''}
              id="teacher-form-hire-date"
              invalid={Boolean(fieldError('hire_date'))}
              name="hire_date"
              required
              type="date"
            />
          </FormField>
          <FormField
            error={fieldError('status')}
            htmlFor="teacher-form-status"
            label="Status"
          >
            <Select
              defaultValue={teacher?.status ?? 'active'}
              id="teacher-form-status"
              invalid={Boolean(fieldError('status'))}
              name="status"
            >
              <option value="active">Active</option>
              <option value="on_leave">On leave</option>
              <option value="terminated">Terminated</option>
            </Select>
          </FormField>
          <FormField
            error={fieldError('user_id')}
            helperText={
              isEditing
                ? 'Optional: link an existing teacher-role user. Clear this field to unlink. Its email must match.'
                : 'Optional: link an existing teacher-role user. Its email must match.'
            }
            htmlFor="teacher-form-user-id"
            label="Linked user ID"
          >
            <Input
              defaultValue={teacher?.user_id ?? ''}
              id="teacher-form-user-id"
              invalid={Boolean(fieldError('user_id'))}
              min="1"
              name="user_id"
              step="1"
              type="number"
            />
          </FormField>
          <FormField
            error={fieldError('phone')}
            htmlFor="teacher-form-phone"
            label="Phone"
          >
            <Input
              autoComplete="tel"
              defaultValue={teacher?.phone ?? ''}
              id="teacher-form-phone"
              invalid={Boolean(fieldError('phone'))}
              name="phone"
              type="tel"
            />
          </FormField>
          <FormField
            error={fieldError('gender')}
            htmlFor="teacher-form-gender"
            label="Gender"
          >
            <Input
              defaultValue={teacher?.gender ?? ''}
              id="teacher-form-gender"
              invalid={Boolean(fieldError('gender'))}
              name="gender"
            />
          </FormField>
          <FormField
            error={fieldError('date_of_birth')}
            htmlFor="teacher-form-date-of-birth"
            label="Date of birth"
          >
            <Input
              defaultValue={teacher?.date_of_birth ?? ''}
              id="teacher-form-date-of-birth"
              invalid={Boolean(fieldError('date_of_birth'))}
              name="date_of_birth"
              type="date"
            />
          </FormField>
          <div className="sm:col-span-2 xl:col-span-3">
            <FormField
              error={fieldError('address')}
              htmlFor="teacher-form-address"
              label="Address"
            >
              <textarea
                className={`min-h-24 w-full rounded-lg border bg-surface px-3.5 py-2.5 text-sm text-ink shadow-sm transition placeholder:text-muted/75 focus-visible:border-brand-600 focus-visible:ring-2 focus-visible:ring-brand-100 focus-visible:outline-none ${
                  fieldError('address')
                    ? 'border-danger-600 focus-visible:border-danger-600 focus-visible:ring-danger-50'
                    : 'border-line'
                }`}
                defaultValue={teacher?.address ?? ''}
                id="teacher-form-address"
                name="address"
                aria-invalid={Boolean(fieldError('address')) || undefined}
              />
            </FormField>
          </div>
          <div className="flex flex-wrap gap-3 sm:col-span-2 xl:col-span-3">
            <Button loading={isSubmitting} type="submit">
              {isSubmitting
                ? 'Saving…'
                : isEditing
                  ? 'Update teacher'
                  : 'Create teacher'}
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
