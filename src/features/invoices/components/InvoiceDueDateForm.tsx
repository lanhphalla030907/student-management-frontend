import { type FormEvent, useState } from 'react'
import { Alert } from '../../../components/ui/Feedback'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { ApiError } from '../../../lib/api-client'
import { updateInvoice } from '../invoices-api'
import type { Invoice } from '../types'

interface InvoiceDueDateFormProps {
  invoice: Invoice
  onCancel: () => void
  onSaved: () => void
}

export function InvoiceDueDateForm({
  invoice,
  onCancel,
  onSaved,
}: InvoiceDueDateFormProps) {
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldError, setFieldError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    setError(null)
    setFieldError(null)
    const formData = new FormData(event.currentTarget)
    setIsSaving(true)

    try {
      await updateInvoice(invoice.id, {
        due_date: String(formData.get('due_date') ?? ''),
      })
      onSaved()
    } catch (failure) {
      if (failure instanceof ApiError) {
        setFieldError(failure.validationErrors.due_date?.join(' '))
      }
      setError(
        failure instanceof Error
          ? failure.message
          : 'The invoice could not be updated. Please try again.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Card className="mb-5 p-4 sm:p-5">
      <h2 className="mb-4 text-lg font-semibold text-ink">
        Edit draft invoice due date
      </h2>
      {error && (
        <Alert className="mb-4" tone="error">
          {error}
        </Alert>
      )}
      <form
        aria-busy={isSaving}
        className="flex flex-col gap-4 sm:flex-row sm:items-end"
        onSubmit={handleSubmit}
      >
        <FormField
          error={fieldError ?? undefined}
          htmlFor="invoice-edit-due-date"
          label="Due date"
        >
          <Input
            defaultValue={invoice.due_date}
            id="invoice-edit-due-date"
            invalid={Boolean(fieldError)}
            name="due_date"
            required
            type="date"
          />
        </FormField>
        <div className="flex gap-2">
          <Button loading={isSaving} type="submit">
            Save due date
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
