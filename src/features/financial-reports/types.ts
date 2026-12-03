export interface FinancialReportTotal {
  currency: string
  total_amount: string
  payment_count: number
}

export interface DailyPaymentReport {
  date: string
  totals: FinancialReportTotal[]
  methods: Array<
    FinancialReportTotal & {
      method: string
    }
  >
}

export interface MonthlyPaymentReport {
  month: string
  daily: Array<
    FinancialReportTotal & {
      date: string
    }
  >
  totals: FinancialReportTotal[]
}

export interface ClassGroupOutstandingReport {
  class_group_id: number
  academic_year: string
  term: string
  students: Array<{
    student_id: number
    student_name: string
    currency: string
    outstanding_balance: string
    invoice_count: number
  }>
}

export interface StudentFinancialSummary {
  student: {
    id: number
    name: string
  }
  currencies: Array<{
    currency: string
    total_invoiced: string
    total_paid: string
    outstanding_balance: string
    invoice_count: number
    status_counts: {
      unpaid: number
      partially_paid: number
      paid: number
      overdue: number
    }
  }>
}

export interface PaymentMethodSummary {
  from: string
  to: string
  methods: Array<
    FinancialReportTotal & {
      method: string
    }
  >
}
