import { type FormEvent, useId, useRef, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { Alert } from '../../../components/ui/Feedback'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import {
  buildCreateEmergencyContactInput,
  buildUpdateEmergencyContactInput,
  canSubmitEmergencyContact,
  getEmergencyContactApiError,
  getEmergencyContactErrorMessage,
  getEmergencyContactFieldError,
  getEmergencyContactFieldErrors,
  getEmergencyContactFormValues,
} from '../emergency-contact-utils'
import {
  createStudentEmergencyContact,
  updateStudentEmergencyContact,
} from '../emergency-contacts-api'
import type {
  EmergencyContact,
  EmergencyContactFieldErrors,
  EmergencyContactFormValues,
} from '../types'
import { EmergencyContactModal } from './EmergencyContactModal'

interface EmergencyContactFormProps {
  studentId: number
  contact?: EmergencyContact | null
  onCancel: () => void
  onSaved: (message: string) => void
  onMissing?: (message: string) => void
}

function textareaClassName(invalid: boolean): string {
  return `min-h-24 w-full rounded-control border bg-surface px-3 py-2 text-sm text-ink transition placeholder:text-muted/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted ${
    invalid
      ? 'border-danger-600 focus-visible:border-danger-600 focus-visible:ring-danger-100'
      : 'border-line'
  }`
}

export function EmergencyContactForm({
  studentId,
  contact = null,
  onCancel,
  onSaved,
  onMissing,
}: EmergencyContactFormProps) {
  const [values, setValues] = useState<EmergencyContactFormValues>(() =>
    getEmergencyContactFormValues(contact),
  )
  const [fieldErrors, setFieldErrors] = useState<EmergencyContactFieldErrors>(
    {},
  )
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submissionInProgress = useRef(false)
  const idPrefix = useId()

  function updateField<K extends keyof EmergencyContactFormValues>(
    field: K,
    value: EmergencyContactFormValues[K],
  ): void {
    setValues((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => {
      if (!current[field]) {
        return current
      }

      const next = { ...current }
      delete next[field]
      return next
    })
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault()

    if (
      submissionInProgress.current ||
      !canSubmitEmergencyContact({ isSubmitting, values })
    ) {
      return
    }

    submissionInProgress.current = true
    setIsSubmitting(true)
    setFormError(null)
    setFieldErrors({})

    try {
      if (contact) {
        await updateStudentEmergencyContact(
          studentId,
          contact.id,
          buildUpdateEmergencyContactInput(values),
        )
        onSaved('Emergency contact updated successfully.')
      } else {
        await createStudentEmergencyContact(
          studentId,
          buildCreateEmergencyContactInput(values),
        )
        onSaved('Emergency contact added successfully.')
      }
    } catch (error) {
      if (contact && getEmergencyContactApiError(error)?.status === 404) {
        onMissing?.(
          'This emergency contact no longer exists. The list has been refreshed.',
        )
        return
      }

      setFieldErrors(getEmergencyContactFieldErrors(error))
      setFormError(
        getEmergencyContactErrorMessage(
          error,
          'The emergency contact could not be saved. Please try again.',
        ),
      )
    } finally {
      submissionInProgress.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <EmergencyContactModal
      disabled={isSubmitting}
      open
      subtitle={
        contact
          ? 'Update this emergency contact or make it the primary contact.'
          : 'Add someone the school can contact in an emergency.'
      }
      title={contact ? 'Edit emergency contact' : 'Add emergency contact'}
      onClose={onCancel}
    >
      <form className="space-y-5" noValidate onSubmit={handleSubmit}>
        {formError && <Alert tone="error">{formError}</Alert>}

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            error={getEmergencyContactFieldError(fieldErrors, 'contact_name')}
            htmlFor={`${idPrefix}-contact-name`}
            label="Contact name"
          >
            <Input
              autoComplete="name"
              disabled={isSubmitting}
              id={`${idPrefix}-contact-name`}
              invalid={Boolean(fieldErrors.contact_name)}
              maxLength={255}
              required
              value={values.contact_name}
              onChange={(event) =>
                updateField('contact_name', event.target.value)
              }
            />
          </FormField>

          <FormField
            error={getEmergencyContactFieldError(fieldErrors, 'relationship')}
            htmlFor={`${idPrefix}-relationship`}
            label="Relationship"
          >
            <Input
              disabled={isSubmitting}
              id={`${idPrefix}-relationship`}
              invalid={Boolean(fieldErrors.relationship)}
              maxLength={100}
              placeholder="e.g. Mother, Father, Guardian"
              required
              value={values.relationship}
              onChange={(event) =>
                updateField('relationship', event.target.value)
              }
            />
          </FormField>

          <FormField
            error={getEmergencyContactFieldError(fieldErrors, 'phone')}
            htmlFor={`${idPrefix}-phone`}
            label="Phone"
          >
            <Input
              autoComplete="tel"
              disabled={isSubmitting}
              id={`${idPrefix}-phone`}
              invalid={Boolean(fieldErrors.phone)}
              maxLength={50}
              required
              type="tel"
              value={values.phone}
              onChange={(event) => updateField('phone', event.target.value)}
            />
          </FormField>

          <FormField
            error={getEmergencyContactFieldError(
              fieldErrors,
              'alternative_phone',
            )}
            helperText="Optional"
            htmlFor={`${idPrefix}-alternative-phone`}
            label="Alternative phone"
          >
            <Input
              autoComplete="tel"
              disabled={isSubmitting}
              id={`${idPrefix}-alternative-phone`}
              invalid={Boolean(fieldErrors.alternative_phone)}
              maxLength={50}
              type="tel"
              value={values.alternative_phone}
              onChange={(event) =>
                updateField('alternative_phone', event.target.value)
              }
            />
          </FormField>

          <div className="sm:col-span-2">
            <FormField
              error={getEmergencyContactFieldError(fieldErrors, 'address')}
              helperText="Optional"
              htmlFor={`${idPrefix}-address`}
              label="Address"
            >
              <textarea
                aria-invalid={Boolean(fieldErrors.address) || undefined}
                className={textareaClassName(Boolean(fieldErrors.address))}
                disabled={isSubmitting}
                id={`${idPrefix}-address`}
                maxLength={2000}
                rows={3}
                value={values.address}
                onChange={(event) => updateField('address', event.target.value)}
              />
            </FormField>
          </div>
        </div>

        <label className="flex items-start gap-3 rounded-control border border-line bg-canvas px-3.5 py-3">
          <input
            checked={values.is_primary}
            className="mt-0.5 size-4 rounded border-line text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            disabled={isSubmitting}
            type="checkbox"
            onChange={(event) =>
              updateField('is_primary', event.target.checked)
            }
          />
          <span>
            <span className="block text-sm font-medium text-ink">
              Primary emergency contact
            </span>
            <span className="mt-1 block text-xs leading-5 text-muted">
              Only one contact can be primary. Setting this contact as primary
              clears the current primary contact.
            </span>
          </span>
        </label>

        <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end">
          <Button
            disabled={isSubmitting}
            type="button"
            variant="secondary"
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button loading={isSubmitting} type="submit">
            {contact ? 'Save changes' : 'Add contact'}
          </Button>
        </div>
      </form>
    </EmergencyContactModal>
  )
}
