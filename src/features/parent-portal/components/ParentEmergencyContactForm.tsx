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
} from '../../emergency-contacts/emergency-contact-utils'
import { EmergencyContactModal } from '../../emergency-contacts/components/EmergencyContactModal'
import {
  createParentEmergencyContact,
  updateParentEmergencyContact,
} from '../parent-portal-api'
import type {
  EmergencyContact,
  EmergencyContactFieldErrors,
  EmergencyContactFormValues,
} from '../../emergency-contacts/types'

interface ParentEmergencyContactFormProps {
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

export function ParentEmergencyContactForm({
  studentId,
  contact = null,
  onCancel,
  onSaved,
  onMissing,
}: ParentEmergencyContactFormProps) {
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
        await updateParentEmergencyContact(
          studentId,
          contact.id,
          buildUpdateEmergencyContactInput(values),
        )
        onSaved('Emergency contact updated successfully.')
      } else {
        await createParentEmergencyContact(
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
      <form className="space-y-4" onSubmit={(event) => void handleSubmit(event)}>
        {formError && (
          <Alert tone="error" title="Emergency contact could not be saved">
            {formError}
          </Alert>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            error={getEmergencyContactFieldError(fieldErrors, 'contact_name')}
            htmlFor={`${idPrefix}-contact-name`}
            label="Full name"
            required
          >
            <Input
              disabled={isSubmitting}
              id={`${idPrefix}-contact-name`}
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
            required
          >
            <Input
              disabled={isSubmitting}
              id={`${idPrefix}-relationship`}
              placeholder="Mother, guardian, neighbor…"
              value={values.relationship}
              onChange={(event) => updateField('relationship', event.target.value)}
            />
          </FormField>

          <FormField
            error={getEmergencyContactFieldError(fieldErrors, 'phone')}
            htmlFor={`${idPrefix}-phone`}
            label="Phone number"
            required
          >
            <Input
              disabled={isSubmitting}
              id={`${idPrefix}-phone`}
              type="tel"
              value={values.phone}
              onChange={(event) => updateField('phone', event.target.value)}
            />
          </FormField>

          <FormField
            error={getEmergencyContactFieldError(fieldErrors, 'alternative_phone')}
            htmlFor={`${idPrefix}-alternative-phone`}
            label="Alternative phone"
          >
            <Input
              disabled={isSubmitting}
              id={`${idPrefix}-alternative-phone`}
              type="tel"
              value={values.alternative_phone}
              onChange={(event) =>
                updateField('alternative_phone', event.target.value)
              }
            />
          </FormField>
        </div>

        <FormField
          error={getEmergencyContactFieldError(fieldErrors, 'address')}
          htmlFor={`${idPrefix}-address`}
          label="Address"
        >
          <textarea
            className={textareaClassName(
              Boolean(getEmergencyContactFieldError(fieldErrors, 'address')),
            )}
            disabled={isSubmitting}
            id={`${idPrefix}-address`}
            value={values.address}
            onChange={(event) => updateField('address', event.target.value)}
          />
        </FormField>

        <FormField
          error={getEmergencyContactFieldError(fieldErrors, 'is_primary')}
          htmlFor={`${idPrefix}-is-primary`}
          label="Primary contact"
        >
          <label className="flex items-center gap-3 text-sm text-ink">
            <input
              checked={values.is_primary}
              className="size-4 rounded border-line text-primary focus:ring-primary"
              disabled={isSubmitting}
              id={`${idPrefix}-is-primary`}
              type="checkbox"
              onChange={(event) => updateField('is_primary', event.target.checked)}
            />
            Make this the primary emergency contact
          </label>
        </FormField>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button
            disabled={isSubmitting}
            onClick={onCancel}
            type="button"
            variant="outline"
          >
            Cancel
          </Button>
          <Button
            disabled={!canSubmitEmergencyContact({ isSubmitting, values })}
            type="submit"
          >
            {isSubmitting
              ? contact
                ? 'Saving…'
                : 'Adding…'
              : contact
                ? 'Save changes'
                : 'Add contact'}
          </Button>
        </div>
      </form>
    </EmergencyContactModal>
  )
}
