import { type FormEvent, useState } from 'react'
import { Alert } from '../../../components/ui/Feedback'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { ApiError } from '../../../lib/api-client'
import { createPayment } from '../payments-api'
import type { Invoice } from '../../invoices/types'
import type { PaymentInput } from '../types'

interface PaymentFormProps {
  invoice: Invoice
  onCancel: () => void
  onSaved: () => void
}

export function PaymentForm({
  invoice,
  onCancel,
  onSaved,
}: PaymentFormProps) {
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    setError(null)
    setFieldErrors({})
    const formData = new FormData(event.currentTarget)
    const input: PaymentInput = {
      amount: String(formData.get('amount') ?? '').trim(),
      method: String(formData.get('method') ?? '').trim(),
    }
    const paidAt = String(formData.get('paid_at') ?? '')
    const reference = String(formData.get('reference') ?? '').trim()
    const note = String(formData.get('note') ?? '').trim()
    if (paidAt) {
      input.paid_at = paidAt
    }
    if (reference) {
      input.reference = reference
    }
    if (note) {
      input.note = note
    }

    setIsSaving(true)
    try {
      await createPayment(invoice.id, input)
      onSaved()
    } catch (failure) {
      if (failure instanceof ApiError) {
        setFieldErrors(failure.validationErrors)
      }
      setError(
        failure instanceof Error
          ? failure.message
          : 'The payment could not be recorded. Please try again.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  function fieldError(field: string): string | undefined {
    return fieldErrors[field]?.join(' ')
  }

  return (
    <Card className="mb-5 p-4 sm:p-5">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-ink">Record payment</h2>
        <p className="mt-1 text-sm text-muted">
          Invoice {invoice.invoice_number} has{' '}
          <strong className="font-semibold text-ink">
            {invoice.outstanding_amount} {invoice.currency}
          </strong>{' '}
          outstanding, as reported by the backend.
        </p>
      </div>
      {error && (
        <Alert className="mb-5" tone="error">
          {error}
        </Alert>
      )}
      <form
        aria-busy={isSaving}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        onSubmit={handleSubmit}
      >
        <fieldset disabled={isSaving} className="contents">
          <FormField
            error={fieldError('amount')}
            htmlFor="payment-amount"
            label={`Amount (${invoice.currency})`}
          >
            <Input
              id="payment-amount"
              invalid={Boolean(fieldError('amount'))}
              max={invoice.outstanding_amount}
              min="0.01"
              name="amount"
              required
              step="0.01"
              type="number"
            />
          </FormField>
          <FormField
            error={fieldError('method')}
            helperText="Enter the payment method accepted by your school."
            htmlFor="payment-method"
            label="Method"
          >
            <Input
              autoComplete="off"
              id="payment-method"
              invalid={Boolean(fieldError('method'))}
              maxLength={50}
              name="method"
              required
            />
          </FormField>
          <FormField
            error={fieldError('paid_at')}
            helperText="Leave blank to use the backend's current time."
            htmlFor="payment-paid-at"
            label="Paid at"
          >
            <Input
              id="payment-paid-at"
              invalid={Boolean(fieldError('paid_at'))}
              name="paid_at"
              type="datetime-local"
            />
          </FormField>
          <FormField
            error={fieldError('reference')}
            htmlFor="payment-reference"
            label="Reference"
          >
            <Input
              autoComplete="off"
              id="payment-reference"
              invalid={Boolean(fieldError('reference'))}
              maxLength={100}
              name="reference"
            />
          </FormField>
          <div className="sm:col-span-2 xl:col-span-3">
            <FormField
              error={fieldError('note')}
              htmlFor="payment-note"
              label="Note"
            >
              <textarea
                aria-invalid={Boolean(fieldError('note')) || undefined}
                className={`min-h-24 w-full rounded-lg border bg-surface px-3.5 py-2.5 text-sm text-ink shadow-sm transition placeholder:text-muted/75 focus-visible:border-brand-600 focus-visible:ring-2 focus-visible:ring-brand-100 focus-visible:outline-none ${
                  fieldError('note')
                    ? 'border-danger-600 focus-visible:border-danger-600 focus-visible:ring-danger-50'
                    : 'border-line'
                }`}
                maxLength={2000}
                name="note"
              />
            </FormField>
          </div>
          <div className="flex flex-wrap gap-3 sm:col-span-2 xl:col-span-3">
            <Button
              disabled={
                isSaving ||
                invoice.status === 'draft' ||
                invoice.outstanding_amount === '0.00'
              }
              loading={isSaving}
              type="submit"
            >
              Record payment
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
        </fieldset>
      </form>
    </Card>
  )
}
