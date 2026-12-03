import { apiRequest } from '../../lib/api-client'
import type {
  InvoicePaymentsData,
  Payment,
  PaymentInput,
  PaymentListQuery,
  PaymentsData,
} from './types'

function buildPaymentParams(query: PaymentListQuery): URLSearchParams {
  const params = new URLSearchParams({
    page: String(query.page),
    per_page: String(query.perPage),
  })
  const filters: Record<string, string> = {
    invoice_id: query.invoiceId,
    student_id: query.studentId,
    currency: query.currency,
    method: query.method,
    date_from: query.dateFrom,
    date_to: query.dateTo,
  }
  for (const [key, value] of Object.entries(filters)) {
    if (value) {
      params.set(key, value)
    }
  }
  return params
}

export function getPayments(
  query: PaymentListQuery,
  signal?: AbortSignal,
): Promise<PaymentsData> {
  return apiRequest<PaymentsData>(
    `payments?${buildPaymentParams(query).toString()}`,
    { signal },
  )
}

export function getPayment(
  id: number,
  signal?: AbortSignal,
): Promise<Payment> {
  return apiRequest<Payment>(`payments/${id}`, { signal })
}

export function getInvoicePayments(
  invoiceId: number,
  page: number,
  perPage: number,
  signal?: AbortSignal,
): Promise<InvoicePaymentsData> {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  })
  return apiRequest<InvoicePaymentsData>(
    `invoices/${invoiceId}/payments?${params.toString()}`,
    { signal },
  )
}

export function createPayment(
  invoiceId: number,
  input: PaymentInput,
): Promise<Payment> {
  return apiRequest<Payment>(`invoices/${invoiceId}/payments`, {
    method: 'POST',
    body: input,
  })
}
