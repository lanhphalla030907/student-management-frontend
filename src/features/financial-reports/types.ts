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

export interface FinancialDashboardSummary {
  currency: string
  total_invoiced: string
  total_collected: string
  outstanding_balance: string
  overdue_amount: string
}

export interface FinancialDashboardStatusCount {
  currency: string
  draft: number
  unpaid: number
  partially_paid: number
  paid: number
  overdue: number
  total: number
}

export interface FinancialDashboardMonthlyPoint {
  month: string
  currency: string
  invoiced_amount: string
  collected_amount: string
}

export interface FinancialDashboardPeriodOption {
  id: number
  name: string
  starts_on: string
  ends_on: string
}

export interface FinancialDashboardPeriod {
  start_date: string
  end_date: string
  start_month: string
  end_month: string
  chart_start_month: string | null
  chart_end_month: string | null
}

export interface FinancialDashboardReport {
  as_of: string
  academic_year: FinancialDashboardPeriodOption | null
  academic_term: FinancialDashboardPeriodOption | null
  months: number
  period: FinancialDashboardPeriod
  currencies: string[]
  summary: FinancialDashboardSummary[]
  invoice_status_counts: FinancialDashboardStatusCount[]
  monthly_series: FinancialDashboardMonthlyPoint[]
}

export interface FinancialDashboardQuery {
  academicYearId?: number
  academicTermId?: number
  asOf?: string
}
