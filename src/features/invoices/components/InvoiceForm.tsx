import { type FormEvent, useRef, useState } from 'react'
import { Alert } from '../../../components/ui/Feedback'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { Pagination } from '../../../components/ui/Pagination'
import { Select } from '../../../components/ui/Select'
import { ApiError } from '../../../lib/api-client'
import { useFeeStructures } from '../../fee-structures/hooks/useFeeStructures'
import { useStudents } from '../../students/hooks/useStudents'
import { createInvoice } from '../invoices-api'

interface InvoiceFormProps {
  onCancel: () => void
  onSaved: (message: string) => void
}

export function InvoiceForm({ onCancel, onSaved }: InvoiceFormProps) {
  const [studentSearch, setStudentSearch] = useState('')
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [selectedFeeStructureId, setSelectedFeeStructureId] = useState('')
  const [feePage, setFeePage] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const submissionInProgress = useRef(false)
  const students = useStudents({
    search: studentSearch,
    status: 'active',
    sortBy: 'name',
    sortOrder: 'asc',
    page: 1,
    perPage: 100,
  })
  const feeStructures = useFeeStructures({
    classGroupId: '',
    academicYear: '',
    term: '',
    status: '',
    page: feePage,
    perPage: 100,
  })
  const studentOptions = students.data?.students ?? []
  const feeStructureOptions = feeStructures.data?.fee_structures ?? []
  const feePagination = feeStructures.data?.pagination
  const lookupError = students.error ?? feeStructures.error
  const lookupLoading = students.isLoading || feeStructures.isLoading

  function retryLookups(): void {
    if (students.error) {
      students.retry()
    }
    if (feeStructures.error) {
      feeStructures.retry()
    }
  }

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
    const studentId = Number(selectedStudentId)
    const feeStructureId = Number(selectedFeeStructureId)
    if (
      !studentOptions.some((student) => student.id === studentId) ||
      !Number.isInteger(feeStructureId) ||
      feeStructureId < 1
    ) {
      setFormError('Select an active student and a fee structure.')
      return
    }

    submissionInProgress.current = true
    setIsSubmitting(true)
    try {
      await createInvoice({
        student_id: studentId,
        fee_structure_id: feeStructureId,
      })
      onSaved('Draft invoice created successfully.')
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(error.validationErrors)
      }
      setFormError(
        error instanceof Error
          ? error.message
          : 'The invoice could not be created. Please try again.',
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
          <h2 className="text-lg font-semibold text-ink" id="invoice-form-title">
            Create draft invoice
          </h2>
          <p className="mt-1 text-sm text-muted">
            The backend sets the invoice number, amount, due date, currency, and
            draft status from the selected fee structure.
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

      {lookupError && (
        <Alert
          className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
          tone="error"
        >
          <span>{lookupError}</span>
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
      {feeStructures.data && feeStructureOptions.length === 0 && (
        <Alert className="mb-5" tone="warning">
          No fee structures are available. Create a fee structure before
          creating an invoice.
        </Alert>
      )}
      {formError && (
        <Alert className="mb-5" tone="error">
          {formError}
        </Alert>
      )}

      <form
        aria-busy={isSubmitting}
        aria-labelledby="invoice-form-title"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        onSubmit={handleSubmit}
      >
        <fieldset disabled={isSubmitting} className="contents">
          <FormField
            helperText="Search by student name or email."
            htmlFor="invoice-student-search"
            label="Find student"
          >
            <Input
              autoComplete="off"
              id="invoice-student-search"
              onChange={(event) => {
                setStudentSearch(event.currentTarget.value)
                setSelectedStudentId('')
              }}
              placeholder="Student name or email"
              type="search"
              value={studentSearch}
            />
          </FormField>
          <FormField
            error={fieldError('student_id')}
            htmlFor="invoice-student"
            label="Active student"
          >
            <Select
              disabled={students.isLoading}
              id="invoice-student"
              invalid={Boolean(fieldError('student_id'))}
              name="student_id"
              onChange={(event) =>
                setSelectedStudentId(event.currentTarget.value)
              }
              required
              value={selectedStudentId}
            >
              <option value="" disabled>
                {students.isLoading
                  ? 'Loading students…'
                  : 'Select a student'}
              </option>
              {studentOptions.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name} ({student.email})
                </option>
              ))}
            </Select>
          </FormField>
          <FormField
            error={fieldError('fee_structure_id')}
            htmlFor="invoice-fee-structure"
            label="Fee structure"
          >
            <Select
              disabled={feeStructures.isLoading}
              id="invoice-fee-structure"
              invalid={Boolean(fieldError('fee_structure_id'))}
              name="fee_structure_id"
              onChange={(event) =>
                setSelectedFeeStructureId(event.currentTarget.value)
              }
              required
              value={selectedFeeStructureId}
            >
              <option value="" disabled>
                {feeStructures.isLoading
                  ? 'Loading fee structures…'
                  : 'Select a fee structure'}
              </option>
              {feeStructureOptions.map((feeStructure) => (
                <option key={feeStructure.id} value={feeStructure.id}>
                  {feeStructure.name} — {feeStructure.class_group.name},{' '}
                  {feeStructure.academic_year} {feeStructure.term} (
                  {feeStructure.amount} {feeStructure.currency})
                </option>
              ))}
              {selectedFeeStructureId &&
                !feeStructureOptions.some(
                  (feeStructure) =>
                    String(feeStructure.id) === selectedFeeStructureId,
                ) && (
                  <option value={selectedFeeStructureId}>
                    Selected fee structure #{selectedFeeStructureId}
                  </option>
                )}
            </Select>
          </FormField>
          {feePagination && feePagination.last_page > 1 && (
            <div className="sm:col-span-2">
              <Pagination
                currentPage={feePagination.current_page}
                label="Fee structure selector pagination"
                lastPage={feePagination.last_page}
                onPageChange={setFeePage}
                perPage={feePagination.per_page}
                total={feePagination.total}
              />
            </div>
          )}
          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <Button
              disabled={
                isSubmitting ||
                lookupLoading ||
                Boolean(lookupError) ||
                studentOptions.length === 0 ||
                feeStructureOptions.length === 0
              }
              loading={isSubmitting}
              type="submit"
            >
              Create draft invoice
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
