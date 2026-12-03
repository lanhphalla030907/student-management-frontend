import { type FormEvent, useRef, useState } from 'react'
import { Alert } from '../../../components/ui/Feedback'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { useAcademicYearTerms, useAcademicYears } from '../../academic-periods/hooks/useAcademicYears'
import { useClassGroups } from '../../class-groups/hooks/useClassGroups'
import { ApiError } from '../../../lib/api-client'
import {
  createFeeStructure,
  updateFeeStructure,
} from '../fee-structures-api'
import type {
  FeeStructure,
  FeeStructureInput,
  FeeStructureUpdateInput,
} from '../types'

interface FeeStructureFormProps {
  feeStructure?: FeeStructure | null
  onCancel: () => void
  onSaved: (message: string) => void
}

export function FeeStructureForm({
  feeStructure = null,
  onCancel,
  onSaved,
}: FeeStructureFormProps) {
  const isEditing = feeStructure !== null
  const classGroups = useClassGroups({ page: 1, perPage: 100 })
  const years = useAcademicYears({ page: 1, perPage: 100 })
  const [selectedClassGroupId, setSelectedClassGroupId] = useState(
    feeStructure?.class_group.id ? String(feeStructure.class_group.id) : '',
  )
  const [selectedYearId, setSelectedYearId] = useState(
    feeStructure?.academic_year_id ? String(feeStructure.academic_year_id) : '',
  )
  const [selectedTermId, setSelectedTermId] = useState(
    feeStructure?.academic_term_id ? String(feeStructure.academic_term_id) : '',
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const submissionInProgress = useRef(false)
  const groupOptions = classGroups.data?.data ?? []
  const yearOptions = years.data?.academic_years ?? []
  const selectedYear =
    yearOptions.find((year) => String(year.id) === selectedYearId) ??
    (feeStructure
      ? yearOptions.find((year) => year.name === feeStructure.academic_year)
      : (yearOptions.find((year) => year.is_current) ?? yearOptions[0]))
  const terms = useAcademicYearTerms(selectedYear?.id ?? null)
  const termOptions = terms.data?.academic_terms ?? []
  const selectedTerm =
    termOptions.find((term) => String(term.id) === selectedTermId) ??
    (feeStructure
      ? termOptions.find((term) => term.name === feeStructure.term)
      : (termOptions.find((term) => term.is_current) ?? termOptions[0]))
  const lookupsError =
    classGroups.error ?? years.error ?? terms.error
  const lookupsLoading =
    classGroups.isLoading || years.isLoading ||
    (selectedYear !== undefined && terms.isLoading)
  const showCurrentGroup =
    feeStructure !== null &&
    !groupOptions.some(
      (group) =>
        group.id === feeStructure.class_group.id && group.status === 'active',
    )

  function getFieldError(field: string): string | undefined {
    return fieldErrors[field]?.join(' ')
  }

  function retryLookups(): void {
    if (classGroups.error) {
      classGroups.retry()
    }
    if (years.error) {
      years.retry()
    }
    if (terms.error) {
      terms.retry()
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (submissionInProgress.current) {
      return
    }

    setFormError(null)
    setFieldErrors({})
    if (!selectedYear || !selectedTerm) {
      setFormError(
        'Select an academic year and term before saving the fee structure.',
      )
      return
    }

    const formData = new FormData(event.currentTarget)
    const input: FeeStructureInput = {
      class_group_id: Number(formData.get('class_group_id') ?? 0),
      name: String(formData.get('name') ?? '').trim(),
      academic_year_id: selectedYear.id,
      academic_term_id: selectedTerm.id,
      academic_year: selectedYear.name,
      term: selectedTerm.name,
      amount: String(formData.get('amount') ?? '').trim(),
      currency: String(formData.get('currency') ?? '').trim().toUpperCase(),
      due_date: String(formData.get('due_date') ?? ''),
      status: formData.get('status') === 'inactive' ? 'inactive' : 'active',
    }

    submissionInProgress.current = true
    setIsSubmitting(true)

    try {
      if (feeStructure) {
        const update: FeeStructureUpdateInput = { ...input }
        if (input.class_group_id === feeStructure.class_group.id) {
          delete update.class_group_id
        }
        await updateFeeStructure(feeStructure.id, update)
        onSaved('Fee structure updated successfully.')
      } else {
        await createFeeStructure(input)
        onSaved('Fee structure created successfully.')
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(error.validationErrors)
      }
      setFormError(
        error instanceof Error
          ? error.message
          : 'The fee structure could not be saved. Please try again.',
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
            id="fee-structure-form-title"
          >
            {isEditing ? 'Edit fee structure' : 'Create fee structure'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {isEditing
              ? 'Changes to financial fields may be restricted after invoices are issued.'
              : 'Define a class group fee for an academic year and term.'}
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

      {lookupsError && (
        <Alert
          className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
          tone="error"
        >
          <span>{lookupsError}</span>
          <Button
            className="w-full sm:w-auto"
            onClick={retryLookups}
            size="sm"
            type="button"
            variant="secondary"
          >
            Retry lookups
          </Button>
        </Alert>
      )}
      {formError && (
        <Alert className="mb-5" tone="error">
          {formError}
        </Alert>
      )}

      <form
        aria-busy={isSubmitting}
        aria-labelledby="fee-structure-form-title"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        onSubmit={handleSubmit}
      >
        <fieldset disabled={isSubmitting} className="contents">
          <FormField
            error={getFieldError('class_group_id')}
            htmlFor="fee-structure-group"
            label="Class group"
          >
            <Select
              disabled={classGroups.isLoading}
              id="fee-structure-group"
              invalid={Boolean(getFieldError('class_group_id'))}
              name="class_group_id"
              onChange={(event) =>
                setSelectedClassGroupId(event.currentTarget.value)
              }
              required
              value={selectedClassGroupId}
            >
              <option value="" disabled>
                {classGroups.isLoading
                  ? 'Loading class groups…'
                  : 'Select an active class group'}
              </option>
              {showCurrentGroup && (
                <option value={feeStructure?.class_group.id ?? ''}>
                  {feeStructure?.class_group.name ?? 'Current class group'}{' '}
                  (current)
                </option>
              )}
              {groupOptions
                .filter((group) => group.status === 'active')
                .map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name} ({group.code})
                  </option>
                ))}
            </Select>
          </FormField>
          <FormField
            error={getFieldError('name')}
            htmlFor="fee-structure-name"
            label="Name"
          >
            <Input
              defaultValue={feeStructure?.name ?? ''}
              id="fee-structure-name"
              invalid={Boolean(getFieldError('name'))}
              maxLength={255}
              name="name"
              required
            />
          </FormField>
          <FormField
            error={getFieldError('status')}
            htmlFor="fee-structure-status"
            label="Status"
          >
            <Select
              defaultValue={feeStructure?.status ?? 'active'}
              id="fee-structure-status"
              invalid={Boolean(getFieldError('status'))}
              name="status"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </FormField>
          <FormField
            error={
              getFieldError('academic_year_id') ??
              getFieldError('academic_year')
            }
            htmlFor="fee-structure-year"
            label="Academic year"
          >
            <Select
              disabled={years.isLoading}
              id="fee-structure-year"
              invalid={Boolean(
                getFieldError('academic_year_id') ??
                  getFieldError('academic_year'),
              )}
              onChange={(event) => {
                setSelectedYearId(event.currentTarget.value)
                setSelectedTermId('')
              }}
              required
              value={selectedYear ? String(selectedYear.id) : ''}
            >
              <option value="" disabled>
                {years.isLoading
                  ? 'Loading academic years…'
                  : 'Select an academic year'}
              </option>
              {yearOptions.map((year) => (
                <option key={year.id} value={year.id}>
                  {year.name}{year.is_current ? ' (current)' : ''}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField
            error={
              getFieldError('academic_term_id') ?? getFieldError('term')
            }
            htmlFor="fee-structure-term"
            label="Term"
          >
            <Select
              disabled={!selectedYear || terms.isLoading || Boolean(terms.error)}
              id="fee-structure-term"
              invalid={Boolean(
                getFieldError('academic_term_id') ?? getFieldError('term'),
              )}
              onChange={(event) => setSelectedTermId(event.currentTarget.value)}
              required
              value={selectedTerm ? String(selectedTerm.id) : ''}
            >
              <option value="" disabled>
                {terms.isLoading ? 'Loading terms…' : 'Select a term'}
              </option>
              {termOptions.map((term) => (
                <option key={term.id} value={term.id}>
                  {term.name}{term.is_current ? ' (current)' : ''}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField
            error={getFieldError('amount')}
            htmlFor="fee-structure-amount"
            label="Amount"
          >
            <Input
              defaultValue={feeStructure?.amount ?? ''}
              id="fee-structure-amount"
              invalid={Boolean(getFieldError('amount'))}
              max="9999999999.99"
              min="0.01"
              name="amount"
              required
              step="0.01"
              type="number"
            />
          </FormField>
          <FormField
            error={getFieldError('currency')}
            helperText="Three-letter currency code."
            htmlFor="fee-structure-currency"
            label="Currency"
          >
            <Input
              autoComplete="off"
              defaultValue={feeStructure?.currency ?? 'USD'}
              id="fee-structure-currency"
              invalid={Boolean(getFieldError('currency'))}
              maxLength={3}
              name="currency"
              required
            />
          </FormField>
          <FormField
            error={getFieldError('due_date')}
            htmlFor="fee-structure-due-date"
            label="Due date"
          >
            <Input
              defaultValue={feeStructure?.due_date ?? ''}
              id="fee-structure-due-date"
              invalid={Boolean(getFieldError('due_date'))}
              name="due_date"
              required
              type="date"
            />
          </FormField>
          <div className="flex flex-wrap gap-3 sm:col-span-2 xl:col-span-3">
            <Button
              disabled={
                isSubmitting ||
                lookupsLoading ||
                Boolean(lookupsError) ||
                !selectedYear ||
                !selectedTerm
              }
              loading={isSubmitting}
              type="submit"
            >
              {isSubmitting
                ? 'Saving…'
                : isEditing
                  ? 'Update fee structure'
                  : 'Create fee structure'}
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
