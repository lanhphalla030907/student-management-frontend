import type { FinancialPagination } from '../fee-structures/types'

export type InvoiceStatus =
  | 'draft'
  | 'unpaid'
  | 'partially_paid'
  | 'paid'
  | 'overdue'

export interface InvoiceStudent {
  id: number
  name: string
  email: string
  status: string
}

export interface Invoice {
  id: number
  invoice_number: string
  student_id: number
  fee_structure_id: number
  class_group_id: number
  academic_year_id: number | null
  academic_term_id: number | null
  student: InvoiceStudent
  fee_structure: {
    id: number
    name: string
  }
  class_group: {
    id: number
    name: string
    code: string
  }
  academic_year: string
  term: string
  total_amount: string
  amount_paid: string
  outstanding_amount: string
  currency: string
  due_date: string
  status: string
  effective_status: string
  is_overdue: boolean
  issued_at: string | null
  created_at: string | null
  updated_at: string | null
}

export interface InvoiceListQuery {
  studentId: string
  feeStructureId: string
  classGroupId: string
  academicYear: string
  term: string
  currency: string
  status: InvoiceStatus | ''
  page: number
  perPage: number
}

export interface InvoicesData {
  invoices: Invoice[]
  pagination: FinancialPagination
}

export interface CreateInvoiceInput {
  student_id: number
  fee_structure_id: number
}

export interface UpdateInvoiceInput {
  due_date: string
}

export interface BulkIssueResult {
  issued_count: number
  invoices: Invoice[]
}

export interface StudentBalance {
  student: {
    id: number
    name: string
    email: string
  }
  balances: Array<{
    currency: string
    total_invoiced: string
    total_paid: string
    outstanding_balance: string
    overdue_balance: string
    invoice_count: number
    overdue_invoice_count: number
  }>
}
