import { type FormEvent, useRef, useState } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Alert } from '../../../components/ui/Feedback'
import { FormField } from '../../../components/ui/FormField'
import { Select } from '../../../components/ui/Select'
import {
  buildUpdateParentRelationshipInput,
  getParentApiError,
  getParentFieldError,
  getParentFieldErrors,
  getParentInitials,
  getParentRelationshipErrorMessage,
  getRelationshipFormValues,
  getRelationshipTypeLabel,
  isRelationshipType,
  RELATIONSHIP_TYPE_OPTIONS,
} from '../parent-utils'
import { updateParentRelationship } from '../parents-api'
import type { ParentFieldErrors, ParentRecord } from '../types'
import { ParentRelationshipModal } from './ParentRelationshipModal'

interface EditParentRelationshipFormProps {
  studentId: number
  parent: ParentRecord
  onCancel: () => void
  onSaved: (message: string) => void
  onMissing: (message: string) => void
}

export function EditParentRelationshipForm({
  studentId,
  parent,
  onCancel,
  onSaved,
  onMissing,
}: EditParentRelationshipFormProps) {
  const [values, setValues] = useState(() => getRelationshipFormValues(parent))
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<ParentFieldErrors>({})
  const submissionInProgress = useRef(false)

  function fieldError(field: string): string | undefined {
    return getParentFieldError(fieldErrors, field)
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
      await updateParentRelationship(
        studentId,
        parent.parent_profile_id,
        buildUpdateParentRelationshipInput(
          values.relationship_type,
          values.is_primary,
        ),
      )
      onSaved('Parent relationship updated successfully.')
    } catch (error) {
      if (getParentApiError(error)?.status === 404) {
        onMissing(
          'This parent relationship no longer exists. The linked parent list has been refreshed.',
        )
        return
      }

      setFieldErrors(getParentFieldErrors(error))
      setFormError(
        getParentRelationshipErrorMessage(
          error,
          'The parent relationship could not be updated. Please try again.',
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
      open
      subtitle="Only the relationship type and primary-guardian status can be changed."
      title="Edit parent relationship"
      onClose={onCancel}
    >
      {formError && (
        <Alert className="mb-4" tone="error">
          {formError}
        </Alert>
      )}

      <div className="rounded-control border border-line bg-canvas/60 px-3.5 py-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary"
          >
            {getParentInitials(parent.full_name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">
              {parent.full_name}
            </p>
            <p className="mt-0.5 truncate text-xs text-muted">{parent.email}</p>
          </div>
          <Badge className="ml-auto shrink-0" dot={false} variant="neutral">
            {getRelationshipTypeLabel(
              parent.student_relationship?.relationship_type,
            )}
          </Badge>
        </div>
      </div>

      <form
        aria-busy={isSubmitting}
        className="mt-5 space-y-4"
        noValidate
        onSubmit={handleSubmit}
      >
        <fieldset className="contents" disabled={isSubmitting}>
          <FormField
            error={fieldError('relationship_type')}
            helperText="Choose the relationship this parent has with the student."
            htmlFor="edit-parent-relationship-type"
            label="Relationship to student"
          >
            <Select
              id="edit-parent-relationship-type"
              invalid={Boolean(fieldError('relationship_type'))}
              name="relationship_type"
              required
              value={values.relationship_type}
              onChange={(event) => {
                const nextValue = event.currentTarget.value
                if (isRelationshipType(nextValue)) {
                  setValues((current) => ({
                    ...current,
                    relationship_type: nextValue,
                  }))
                  setFormError(null)
                  setFieldErrors({})
                }
              }}
            >
              {RELATIONSHIP_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FormField>

          <label className="flex items-start gap-3 rounded-control border border-line bg-canvas/40 px-3.5 py-3">
            <input
              checked={values.is_primary}
              className="mt-0.5 size-4 shrink-0 accent-primary"
              name="is_primary"
              type="checkbox"
              onChange={(event) => {
                const nextIsPrimary = event.currentTarget.checked
                setValues((current) => ({
                  ...current,
                  is_primary: nextIsPrimary,
                }))
                setFormError(null)
                setFieldErrors({})
              }}
            />
            <span>
              <span className="block text-sm font-medium text-ink">
                Primary guardian
              </span>
              <span className="mt-0.5 block text-xs leading-5 text-muted">
                A student can have at most one primary guardian. Setting this
                clears any other primary link automatically.
              </span>
            </span>
          </label>
          {fieldError('is_primary') && (
            <p className="text-xs leading-5 text-danger-600" role="alert">
              {fieldError('is_primary')}
            </p>
          )}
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
            {isSubmitting ? 'Saving…' : 'Save relationship'}
          </Button>
        </div>
      </form>
    </ParentRelationshipModal>
  )
}
