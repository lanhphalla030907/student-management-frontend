import { type FormEvent, useRef, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { Alert } from '../../../components/ui/Feedback'
import {
  buildCreateParentInput,
  buildUpdateParentInput,
  getParentAccountErrorMessage,
  getParentFormValues,
  isDuplicateParentEmailError,
  validateParentForm,
} from '../parent-management-utils'
import {
  getParentFieldError,
  getParentFieldErrors,
} from '../parent-utils'
import { createParent, updateParent } from '../parents-api'
import type {
  ParentFieldErrors,
  ParentFormValues,
  ParentRecord,
} from '../types'
import { ParentAccountFields } from './ParentAccountFields'
import { ParentRelationshipModal } from './ParentRelationshipModal'

interface ParentAccountFormModalProps {
  parent?: ParentRecord | null
  onCancel: () => void
  onSaved: (message: string) => void
}

export function ParentAccountFormModal({
  parent = null,
  onCancel,
  onSaved,
}: ParentAccountFormModalProps) {
  const isEditing = parent !== null
  const [values, setValues] = useState<ParentFormValues>(() =>
    getParentFormValues(parent),
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<ParentFieldErrors>({})
  const submissionInProgress = useRef(false)

  function fieldError(field: string): string | undefined {
    return getParentFieldError(fieldErrors, field)
  }

  function updateValue(field: keyof ParentFormValues, value: string): void {
    setValues((current) => ({ ...current, [field]: value }))
    setFormError(null)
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

    if (submissionInProgress.current) {
      return
    }

    const validationErrors = validateParentForm(values, isEditing)
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      setFormError('Please correct the highlighted fields and try again.')
      return
    }

    setFormError(null)
    setFieldErrors({})
    submissionInProgress.current = true
    setIsSubmitting(true)

    try {
      if (parent) {
        await updateParent(parent.id, buildUpdateParentInput(values))
        onSaved('Parent account updated successfully.')
      } else {
        const created = await createParent(buildCreateParentInput(values))
        onSaved(`Parent account for ${created.full_name} created successfully.`)
      }
    } catch (error) {
      setFieldErrors(getParentFieldErrors(error))
      setFormError(
        isDuplicateParentEmailError(error)
          ? 'A parent account with this email already exists.'
          : getParentAccountErrorMessage(
              error,
              'The parent account could not be saved. Please try again.',
            ),
      )
    } finally {
      submissionInProgress.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <ParentRelationshipModal
      disabled={isSubmitting}
      maxWidthClassName="max-w-2xl"
      open
      subtitle={
        isEditing
          ? 'Update the parent account. The backend keeps the account in the parent role.'
          : 'Create a Parent login account. The backend assigns the parent role automatically.'
      }
      title={isEditing ? 'Edit parent account' : 'Create parent account'}
      onClose={onCancel}
    >
      {formError && (
        <Alert className="mb-4" tone="error">
          {formError}
        </Alert>
      )}

      {!isEditing && (
        <Alert className="mb-4" tone="info">
          Share the password with the parent securely. It is never displayed
          after this form is submitted.
        </Alert>
      )}

      <form
        aria-busy={isSubmitting}
        className="space-y-4"
        noValidate
        onSubmit={handleSubmit}
      >
        <fieldset className="contents" disabled={isSubmitting}>
          <ParentAccountFields
            fieldError={fieldError}
            isEditing={isEditing}
            isSubmitting={isSubmitting}
            values={values}
            onChange={updateValue}
          />
        </fieldset>

        <div className="flex flex-wrap justify-end gap-3 border-t border-line pt-4">
          <Button
            disabled={isSubmitting}
            type="button"
            variant="secondary"
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button loading={isSubmitting} type="submit">
            {isSubmitting
              ? 'Saving…'
              : isEditing
                ? 'Save changes'
                : 'Create parent'}
          </Button>
        </div>
      </form>
    </ParentRelationshipModal>
  )
}
