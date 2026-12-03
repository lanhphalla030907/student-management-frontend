import { apiRequest } from '../../lib/api-client'
import type {
  BulkIssueResult,
  CreateInvoiceInput,
  Invoice,
  InvoiceListQuery,
  InvoicesData,
  StudentBalance,
  UpdateInvoiceInput,
} from './types'

export function getInvoices(
  query: InvoiceListQuery,
  signal?: AbortSignal,
): Promise<InvoicesData> {
  const params = new URLSearchParams({
    page: String(query.page),
    per_page: String(query.perPage),
  })

  const filters: Record<string, string> = {
    student_id: query.studentId,
    fee_structure_id: query.feeStructureId,
    class_group_id: query.classGroupId,
    academic_year: query.academicYear,
    term: query.term,
    currency: query.currency,
    status: query.status,
  }
  for (const [key, value] of Object.entries(filters)) {
    if (value) {
      params.set(key, value)
    }
  }

  return apiRequest<InvoicesData>(`invoices?${params.toString()}`, { signal })
}

export function getInvoice(
  id: number,
  signal?: AbortSignal,
): Promise<Invoice> {
  return apiRequest<Invoice>(`invoices/${id}`, { signal })
}

export function createInvoice(input: CreateInvoiceInput): Promise<Invoice> {
  return apiRequest<Invoice>('invoices', {
    method: 'POST',
    body: input,
  })
}

export function updateInvoice(
  id: number,
  input: UpdateInvoiceInput,
): Promise<Invoice> {
  return apiRequest<Invoice>(`invoices/${id}`, {
    method: 'PUT',
    body: input,
  })
}

export function deleteInvoice(id: number): Promise<null> {
  return apiRequest<null>(`invoices/${id}`, { method: 'DELETE' })
}

export function issueInvoice(id: number): Promise<Invoice> {
  return apiRequest<Invoice>(`invoices/${id}/issue`, { method: 'POST' })
}

export function issueInvoices(invoiceIds: number[]): Promise<BulkIssueResult> {
  return apiRequest<BulkIssueResult>('invoices/issue', {
    method: 'POST',
    body: { invoice_ids: invoiceIds },
  })
}

export function getStudentBalance(
  studentId: number,
  signal?: AbortSignal,
): Promise<StudentBalance> {
  return apiRequest<StudentBalance>(
    `students/${studentId}/outstanding-balance`,
    { signal },
  )
}
