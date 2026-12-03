import type { FinancialPagination } from '../fee-structures/types'

export interface PaymentInvoice {
  id: number
  invoice_number: string
  student_id: number
}

export interface Payment {
  id: number
  invoice_id: number
  invoice: PaymentInvoice
  amount: string
  currency: string
  paid_at: string
  method: string
  reference: string | null
  note: string | null
  received_by_user_id: number
  received_by: {
    id: number
    name: string
  }
  created_at: string | null
  updated_at: string | null
}

export interface PaymentListQuery {
  invoiceId: string
  studentId: string
  currency: string
  method: string
  dateFrom: string
  dateTo: string
  page: number
  perPage: number
}

export interface PaymentsData {
  payments: Payment[]
  pagination: FinancialPagination
}

export interface InvoicePaymentsData extends PaymentsData {
  invoice_id: number
}

export interface PaymentInput {
  amount: string
  method: string
  paid_at?: string
  reference?: string
  note?: string
}
