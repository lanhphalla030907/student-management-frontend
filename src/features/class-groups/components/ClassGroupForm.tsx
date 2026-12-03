import { type FormEvent, useRef, useState } from 'react'
import { Alert } from '../../../components/ui/Feedback'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { ApiError } from '../../../lib/api-client'
import { createClassGroup, updateClassGroup } from '../class-groups-api'
import type { ClassGroup, ClassGroupInput } from '../types'

interface ClassGroupFormProps {
  classGroup?: ClassGroup | null
  onCancel: () => void
  onSaved: (message: string) => void
}

export function ClassGroupForm({
  classGroup = null,
  onCancel,
  onSaved,
}: ClassGroupFormProps) {
  const isEditing = classGroup !== null
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const submissionInProgress = useRef(false)

  function fieldError(field: string): string | undefined {
    return fieldErrors[field]?.join(' ')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (submissionInProgress.current) {
      return
    }

    setFormError(null)
    setFieldErrors({})

    const formData = new FormData(event.currentTarget)
    const capacityValue = String(formData.get('capacity') ?? '').trim()
    const input: ClassGroupInput = {
      name: String(formData.get('name') ?? '').trim(),
      code: String(formData.get('code') ?? '').trim(),
      status: formData.get('status') === 'inactive' ? 'inactive' : 'active',
    }

    if (capacityValue) {
      input.capacity = Number(capacityValue)
    }

    submissionInProgress.current = true
    setIsSubmitting(true)

    try {
      if (classGroup) {
        await updateClassGroup(classGroup.id, input)
        onSaved('Class group updated successfully.')
      } else {
        await createClassGroup(input)
        onSaved('Class group created successfully.')
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(error.validationErrors)
      }
      setFormError(
        error instanceof Error
          ? error.message
          : 'The class group could not be saved. Please try again.',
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
            id="class-group-form-title"
          >
            {isEditing ? 'Edit class group' : 'Create class group'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {isEditing
              ? 'Update the class group details.'
              : 'Add a class group for course offerings and student records.'}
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
        aria-labelledby="class-group-form-title"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        onSubmit={handleSubmit}
      >
        <fieldset disabled={isSubmitting} className="contents">
          <FormField
            error={fieldError('name')}
            htmlFor="class-group-form-name"
            label="Name"
          >
            <Input
              autoComplete="off"
              defaultValue={classGroup?.name ?? ''}
              id="class-group-form-name"
              invalid={Boolean(fieldError('name'))}
              maxLength={255}
              name="name"
              required
            />
          </FormField>
          <FormField
            error={fieldError('code')}
            htmlFor="class-group-form-code"
            label="Code"
          >
            <Input
              autoComplete="off"
              defaultValue={classGroup?.code ?? ''}
              id="class-group-form-code"
              invalid={Boolean(fieldError('code'))}
              maxLength={50}
              name="code"
              required
            />
          </FormField>
          <FormField
            error={fieldError('capacity')}
            helperText="Leave blank if no capacity is set."
            htmlFor="class-group-form-capacity"
            label="Capacity"
          >
            <Input
              defaultValue={classGroup?.capacity ?? ''}
              id="class-group-form-capacity"
              invalid={Boolean(fieldError('capacity'))}
              min="1"
              name="capacity"
              step="1"
              type="number"
            />
          </FormField>
          <FormField
            error={fieldError('status')}
            htmlFor="class-group-form-status"
            label="Status"
          >
            <Select
              defaultValue={
                classGroup?.status === 'inactive' ? 'inactive' : 'active'
              }
              id="class-group-form-status"
              invalid={Boolean(fieldError('status'))}
              name="status"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </FormField>
          <div className="flex flex-wrap gap-3 sm:col-span-2 xl:col-span-3">
            <Button loading={isSubmitting} type="submit">
              {isSubmitting
                ? 'Saving…'
                : isEditing
                  ? 'Update class group'
                  : 'Create class group'}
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
