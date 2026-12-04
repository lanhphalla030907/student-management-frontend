import { apiRequest } from '../../lib/api-client'
import type {
  ClassGroupOutstandingReport,
  DailyPaymentReport,
  FinancialDashboardQuery,
  FinancialDashboardReport,
  MonthlyPaymentReport,
  PaymentMethodSummary,
  StudentFinancialSummary,
} from './types'

export function getDailyPayments(
  date: string,
  signal?: AbortSignal,
): Promise<DailyPaymentReport> {
  const params = new URLSearchParams({ date })
  return apiRequest<DailyPaymentReport>(
    `reports/fees/daily-payments?${params.toString()}`,
    { signal },
  )
}

export function getMonthlyPayments(
  month: string,
  signal?: AbortSignal,
): Promise<MonthlyPaymentReport> {
  const params = new URLSearchParams({ month })
  return apiRequest<MonthlyPaymentReport>(
    `reports/fees/monthly-payments?${params.toString()}`,
    { signal },
  )
}

export function getClassGroupOutstanding(
  classGroupId: number,
  academicYear: string,
  term: string,
  signal?: AbortSignal,
): Promise<ClassGroupOutstandingReport> {
  const params = new URLSearchParams({ academic_year: academicYear, term })
  return apiRequest<ClassGroupOutstandingReport>(
    `reports/fees/class-groups/${classGroupId}/outstanding-balances?${params.toString()}`,
    { signal },
  )
}

export function getStudentFinancialSummary(
  studentId: number,
  signal?: AbortSignal,
): Promise<StudentFinancialSummary> {
  return apiRequest<StudentFinancialSummary>(
    `reports/fees/students/${studentId}/financial-summary`,
    { signal },
  )
}

export function getPaymentMethodSummary(
  from: string,
  to: string,
  signal?: AbortSignal,
): Promise<PaymentMethodSummary> {
  const params = new URLSearchParams({ from, to })
  return apiRequest<PaymentMethodSummary>(
    `reports/fees/payment-methods?${params.toString()}`,
    { signal },
  )
}

export function getFinancialDashboard(
  query: FinancialDashboardQuery = {},
  signal?: AbortSignal,
): Promise<FinancialDashboardReport> {
  const params = new URLSearchParams()
  if (query.academicYearId !== undefined) {
    params.set('academic_year_id', String(query.academicYearId))
  }
  if (query.academicTermId !== undefined) {
    params.set('academic_term_id', String(query.academicTermId))
  }
  if (query.asOf) {
    params.set('as_of', query.asOf)
  }

  const queryString = params.toString()
  const path = queryString
    ? `reports/fees/dashboard?${queryString}`
    : 'reports/fees/dashboard'

  return apiRequest<FinancialDashboardReport>(path, { signal })
}
