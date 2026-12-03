export type FeeStructureStatus = 'active' | 'inactive'

export interface FeeStructureClassGroup {
  id: number
  name: string
  code: string
}

export interface FeeStructure {
  id: number
  class_group: FeeStructureClassGroup
  name: string
  academic_year_id: number | null
  academic_term_id: number | null
  academic_year: string
  term: string
  amount: string
  currency: string
  due_date: string
  status: FeeStructureStatus
  created_at: string | null
  updated_at: string | null
}

export interface FeeStructureInput {
  class_group_id: number
  name: string
  academic_year_id: number
  academic_term_id: number
  academic_year: string
  term: string
  amount: string
  currency: string
  due_date: string
  status: FeeStructureStatus
}

export type FeeStructureUpdateInput = Partial<FeeStructureInput>

export interface FeeStructureListQuery {
  classGroupId: string
  academicYear: string
  term: string
  status: FeeStructureStatus | ''
  page: number
  perPage: number
}

export interface FinancialPagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface FeeStructuresData {
  fee_structures: FeeStructure[]
  pagination: FinancialPagination
}

export interface GeneratedInvoicesResult {
  eligible_count: number
  created_count: number
  skipped_count: number
  invoices: Array<{ id: number; invoice_number: string }>
}
