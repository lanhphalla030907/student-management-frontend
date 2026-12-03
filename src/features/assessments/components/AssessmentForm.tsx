import { type FormEvent } from 'react'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import type { Assessment, AssessmentType } from '../types'

interface AssessmentFormProps {
  assessment: Assessment | null
  fieldErrors: Record<string, string[]>
  isSaving: boolean
  onCancel: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

function fieldError(
  fieldErrors: Record<string, string[]>,
  field: string,
): string | undefined {
  return fieldErrors[field]?.join(' ')
}

const assessmentTypes: Array<{ value: AssessmentType; label: string }> = [
  { value: 'attendance', label: 'Attendance' },
  { value: 'assignment', label: 'Assignment' },
  { value: 'quiz', label: 'Quiz' },
  { value: 'midterm', label: 'Midterm' },
  { value: 'final', label: 'Final' },
  { value: 'participation', label: 'Participation' },
  { value: 'other', label: 'Other' },
]

export function AssessmentForm({
  assessment,
  fieldErrors,
  isSaving,
  onCancel,
  onSubmit,
}: AssessmentFormProps) {
  const isEditing = assessment !== null

  return (
    <Card className="mb-5 p-4 sm:p-5">
      <form
        aria-busy={isSaving}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        key={assessment?.id ?? 'new'}
        onSubmit={onSubmit}
      >
        <h2 className="text-lg font-semibold text-ink sm:col-span-2">
          {isEditing ? 'Edit assessment' : 'Create assessment'}
        </h2>
        <FormField
          error={fieldError(fieldErrors, 'title')}
          htmlFor="assessment-title"
          label="Title"
        >
          <Input
            defaultValue={assessment?.title ?? ''}
            id="assessment-title"
            invalid={Boolean(fieldError(fieldErrors, 'title'))}
            maxLength={255}
            name="title"
            required
          />
        </FormField>
        <FormField
          error={fieldError(fieldErrors, 'type')}
          htmlFor="assessment-type"
          label="Type"
        >
          <Select
            defaultValue={assessment?.type ?? ''}
            id="assessment-type"
            invalid={Boolean(fieldError(fieldErrors, 'type'))}
            name="type"
            required
          >
            <option value="" disabled>
              Select an assessment type
            </option>
            {assessmentTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField
          error={fieldError(fieldErrors, 'max_score')}
          htmlFor="assessment-max-score"
          label="Maximum score"
        >
          <Input
            defaultValue={assessment?.max_score ?? ''}
            id="assessment-max-score"
            invalid={Boolean(fieldError(fieldErrors, 'max_score'))}
            max="99999999.99"
            min="0.01"
            name="max_score"
            required
            step="0.01"
            type="number"
          />
        </FormField>
        <FormField
          error={fieldError(fieldErrors, 'weight')}
          helperText="Assessment weights for this course offering must total no more than 100."
          htmlFor="assessment-weight"
          label="Weight"
        >
          <Input
            defaultValue={assessment?.weight ?? ''}
            id="assessment-weight"
            invalid={Boolean(fieldError(fieldErrors, 'weight'))}
            max="100"
            min="0.01"
            name="weight"
            required
            step="0.01"
            type="number"
          />
        </FormField>
        <FormField
          error={fieldError(fieldErrors, 'description')}
          htmlFor="assessment-description"
          label="Description"
        >
          <textarea
            className="min-h-24 w-full rounded-control border border-line bg-surface px-3 py-2 text-sm text-ink focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:outline-none"
            defaultValue={assessment?.description ?? ''}
            id="assessment-description"
            name="description"
          />
        </FormField>
        <div className="flex flex-wrap gap-2 sm:col-span-2">
          <Button loading={isSaving} type="submit">
            {isEditing ? 'Update assessment' : 'Create assessment'}
          </Button>
          <Button
            disabled={isSaving}
            type="button"
            variant="secondary"
            onClick={onCancel}
          >
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  )
}
