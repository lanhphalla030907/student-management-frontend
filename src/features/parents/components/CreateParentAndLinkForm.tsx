import { type FormEvent, useRef, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { Alert } from '../../../components/ui/Feedback'
import { FormField } from '../../../components/ui/FormField'
import { Select } from '../../../components/ui/Select'
import {
  emptyParentFormValues,
  isDuplicateParentEmailError,
  validateParentForm,
} from '../parent-management-utils'
import {
  buildCreateParentAndLinkInput,
  DEFAULT_RELATIONSHIP_TYPE,
  getParentFieldErrors,
  getParentRelationshipErrorMessage,
  isRelationshipType,
  RELATIONSHIP_TYPE_OPTIONS,
} from '../parent-utils'
import { createParentAndLinkToStudent } from '../parents-api'
import type {
  ParentFieldErrors,
  ParentFormValues,
  RelationshipType,
} from '../types'
import { ParentAccountFields } from './ParentAccountFields'
import { ParentRelationshipModal } from './ParentRelationshipModal'

interface CreateParentAndLinkFormProps {
  studentId: number
  onCancel: () => void
  onSaved: (message: string) => void
}

export function CreateParentAndLinkForm({
  studentId,
  onCancel,
  onSaved,
}: CreateParentAndLinkFormProps) {
  const [values, setValues] = useState<ParentFormValues>(() =>
    emptyParentFormValues(),
  )
  const [relationshipType, setRelationshipType] =
    useState<RelationshipType>(DEFAULT_RELATIONSHIP_TYPE)
  const [isPrimary, setIsPrimary] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<ParentFieldErrors>({})
  const submissionInProgress = useRef(false)

  function fieldError(field: string): string | undefined {
    return fieldErrors[field]?.join(' ')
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

    const validationErrors = validateParentForm(values, false)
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
      const created = await createParentAndLinkToStudent(
        studentId,
        buildCreateParentAndLinkInput(values, relationshipType, isPrimary),
      )
      onSaved(
        `Parent account for ${created.full_name} was created and linked to this student.`,
      )
    } catch (error) {
      setFieldErrors(getParentFieldErrors(error))
      setFormError(
        isDuplicateParentEmailError(error)
          ? 'A parent account with this email already exists.'
          : getParentRelationshipErrorMessage(
              error,
              'The parent account could not be created and linked. Please try again.',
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
      subtitle="The parent account and the link to this student are created together. If either step fails, neither is saved."
      title="Create and link a parent"
      onClose={onCancel}
    >
      {formError && (
        <Alert className="mb-4" tone="error">
          {formError}
        </Alert>
      )}

      <Alert className="mb-4" tone="info">
        The parent signs in with this email and password. Share the password
        securely; it is never returned by the API after this form is submitted.
      </Alert>

      <form
        aria-busy={isSubmitting}
        className="space-y-4"
        noValidate
        onSubmit={handleSubmit}
      >
        <fieldset className="contents" disabled={isSubmitting}>
          <ParentAccountFields
            fieldError={fieldError}
            isEditing={false}
            isSubmitting={isSubmitting}
            values={values}
            onChange={updateValue}
          />

          <div className="mt-5 space-y-4 border-t border-line pt-5">
            <FormField
              error={fieldError('relationship_type')}
              helperText="Choose the relationship this parent has with the student."
              htmlFor="create-parent-relationship-type"
              label="Relationship to student"
            >
              <Select
                id="create-parent-relationship-type"
                invalid={Boolean(fieldError('relationship_type'))}
                name="relationship_type"
                required
                value={relationshipType}
                onChange={(event) => {
                  const nextValue = event.currentTarget.value
                  if (isRelationshipType(nextValue)) {
                    setRelationshipType(nextValue)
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
                checked={isPrimary}
                className="mt-0.5 size-4 shrink-0 accent-primary"
                name="is_primary"
                type="checkbox"
                onChange={(event) => {
                  setIsPrimary(event.currentTarget.checked)
                  setFormError(null)
                  setFieldErrors({})
                }}
              />
              <span>
                <span className="block text-sm font-medium text-ink">
                  Set as primary guardian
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
          </div>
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
            {isSubmitting ? 'Creating and linking…' : 'Create and link parent'}
          </Button>
        </div>
      </form>
    </ParentRelationshipModal>
  )
}
