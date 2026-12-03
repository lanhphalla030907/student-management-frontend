import { type FormEvent, useRef, useState } from 'react'
import { Alert } from '../../../components/ui/Feedback'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { ApiError } from '../../../lib/api-client'
import { createCourse, updateCourse } from '../courses-api'
import type { Course, CourseInput } from '../types'

interface CourseFormProps {
  course?: Course | null
  onCancel: () => void
  onSaved: (message: string) => void
}

export function CourseForm({
  course = null,
  onCancel,
  onSaved,
}: CourseFormProps) {
  const isEditing = course !== null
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
    const creditsValue = String(formData.get('credits') ?? '').trim()
    const input: CourseInput = {
      title: String(formData.get('title') ?? '').trim(),
      code: String(formData.get('code') ?? '').trim(),
      description: String(formData.get('description') ?? '').trim() || null,
    }

    if (creditsValue) {
      input.credits = Number(creditsValue)
    }

    submissionInProgress.current = true
    setIsSubmitting(true)

    try {
      if (course) {
        await updateCourse(course.id, input)
        onSaved('Course updated successfully.')
      } else {
        await createCourse(input)
        onSaved('Course created successfully.')
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(error.validationErrors)
      }
      setFormError(
        error instanceof Error
          ? error.message
          : 'The course could not be saved. Please try again.',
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
          <h2 className="text-lg font-semibold text-ink" id="course-form-title">
            {isEditing ? 'Edit course' : 'Create course'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {isEditing
              ? 'Update the course details.'
              : 'Add a course to the school catalog.'}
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
        aria-labelledby="course-form-title"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        onSubmit={handleSubmit}
      >
        <fieldset disabled={isSubmitting} className="contents">
          <FormField
            error={fieldError('title')}
            htmlFor="course-form-title-input"
            label="Title"
          >
            <Input
              autoComplete="off"
              defaultValue={course?.title ?? ''}
              id="course-form-title-input"
              invalid={Boolean(fieldError('title'))}
              maxLength={255}
              name="title"
              required
            />
          </FormField>
          <FormField
            error={fieldError('code')}
            htmlFor="course-form-code"
            label="Code"
          >
            <Input
              autoComplete="off"
              defaultValue={course?.code ?? ''}
              id="course-form-code"
              invalid={Boolean(fieldError('code'))}
              maxLength={50}
              name="code"
              required
            />
          </FormField>
          <FormField
            error={fieldError('credits')}
            helperText="Leave blank if credits are not specified."
            htmlFor="course-form-credits"
            label="Credits"
          >
            <Input
              defaultValue={course?.credits ?? ''}
              id="course-form-credits"
              invalid={Boolean(fieldError('credits'))}
              min="1"
              name="credits"
              step="1"
              type="number"
            />
          </FormField>
          <div className="sm:col-span-2">
            <FormField
              error={fieldError('description')}
              htmlFor="course-form-description"
              label="Description"
            >
              <textarea
                aria-invalid={Boolean(fieldError('description')) || undefined}
                className={`min-h-24 w-full rounded-lg border bg-surface px-3.5 py-2.5 text-sm text-ink shadow-sm transition placeholder:text-muted/75 focus-visible:border-brand-600 focus-visible:ring-2 focus-visible:ring-brand-100 focus-visible:outline-none ${
                  fieldError('description')
                    ? 'border-danger-600 focus-visible:border-danger-600 focus-visible:ring-danger-50'
                    : 'border-line'
                }`}
                defaultValue={course?.description ?? ''}
                id="course-form-description"
                name="description"
              />
            </FormField>
          </div>
          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <Button loading={isSubmitting} type="submit">
              {isSubmitting
                ? 'Saving…'
                : isEditing
                  ? 'Update course'
                  : 'Create course'}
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
