import { type FormEvent, useRef, useState } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
import {
  Alert,
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../../components/ui/Feedback'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { PageHeader } from '../../../components/ui/PageHeader'
import { Select } from '../../../components/ui/Select'
import { useAcademicYearTerms, useAcademicYears } from '../../academic-periods/hooks/useAcademicYears'
import { useClassGroups } from '../../class-groups/hooks/useClassGroups'
import { useStudents } from '../../students/hooks/useStudents'
import {
  getClassGroupOutstanding,
  getDailyPayments,
  getMonthlyPayments,
  getPaymentMethodSummary,
  getStudentFinancialSummary,
} from '../financial-reports-api'
import type {
  ClassGroupOutstandingReport,
  DailyPaymentReport,
  FinancialReportTotal,
  MonthlyPaymentReport,
  PaymentMethodSummary,
  StudentFinancialSummary,
} from '../types'

type ReportKind = 'daily' | 'monthly' | 'class-group' | 'student' | 'methods'

type ReportResult =
  | { kind: 'daily'; data: DailyPaymentReport }
  | { kind: 'monthly'; data: MonthlyPaymentReport }
  | { kind: 'class-group'; data: ClassGroupOutstandingReport }
  | { kind: 'student'; data: StudentFinancialSummary }
  | { kind: 'methods'; data: PaymentMethodSummary }

const reportOptions: Array<{ kind: ReportKind; label: string }> = [
  { kind: 'daily', label: 'Daily payments' },
  { kind: 'monthly', label: 'Monthly payments' },
  { kind: 'class-group', label: 'Class group outstanding' },
  { kind: 'student', label: 'Student summary' },
  { kind: 'methods', label: 'Payment methods' },
]

const totalColumns: TableColumn<FinancialReportTotal>[] = [
  {
    key: 'currency',
    header: 'Currency',
    render: (row) => <Badge dot={false} variant="info">{row.currency}</Badge>,
  },
  {
    key: 'total_amount',
    header: 'Total amount',
    render: (row) => (
      <span className="font-medium text-ink tabular-nums">
        {row.total_amount} {row.currency}
      </span>
    ),
  },
  {
    key: 'payment_count',
    header: 'Payments',
    render: (row) => (
      <span className="text-muted tabular-nums">{row.payment_count}</span>
    ),
  },
]

const methodColumns: TableColumn<
  FinancialReportTotal & { method: string }
>[] = [
  {
    key: 'method',
    header: 'Method',
    render: (row) => <span className="font-medium text-ink">{row.method}</span>,
  },
  ...totalColumns,
]

const classGroupColumns: TableColumn<
  ClassGroupOutstandingReport['students'][number]
>[] = [
  {
    key: 'student_name',
    header: 'Student',
    render: (row) => (
      <div>
        <p className="font-medium text-ink">{row.student_name}</p>
        <p className="mt-1 text-xs text-muted">Student #{row.student_id}</p>
      </div>
    ),
  },
  {
    key: 'outstanding_balance',
    header: 'Outstanding',
    render: (row) => (
      <span className="font-medium text-ink tabular-nums">
        {row.outstanding_balance} {row.currency}
      </span>
    ),
  },
  {
    key: 'invoice_count',
    header: 'Invoices',
    render: (row) => (
      <span className="text-muted tabular-nums">{row.invoice_count}</span>
    ),
  },
]

const studentSummaryColumns: TableColumn<
  StudentFinancialSummary['currencies'][number]
>[] = [
  {
    key: 'currency',
    header: 'Currency',
    render: (row) => <Badge dot={false} variant="info">{row.currency}</Badge>,
  },
  {
    key: 'total_invoiced',
    header: 'Invoiced',
    render: (row) => (
      <span className="text-muted tabular-nums">
        {row.total_invoiced} {row.currency}
      </span>
    ),
  },
  {
    key: 'total_paid',
    header: 'Paid',
    render: (row) => (
      <span className="text-muted tabular-nums">
        {row.total_paid} {row.currency}
      </span>
    ),
  },
  {
    key: 'outstanding_balance',
    header: 'Outstanding',
    render: (row) => (
      <span className="font-medium text-ink tabular-nums">
        {row.outstanding_balance} {row.currency}
      </span>
    ),
  },
  {
    key: 'invoice_count',
    header: 'Invoices',
    render: (row) => (
      <span className="text-muted tabular-nums">{row.invoice_count}</span>
    ),
  },
  {
    key: 'status_counts',
    header: 'Invoice status counts',
    render: (row) => (
      <div className="min-w-52 text-xs text-muted">
        Unpaid {row.status_counts.unpaid} · Partial{' '}
        {row.status_counts.partially_paid} · Paid {row.status_counts.paid} ·
        Overdue {row.status_counts.overdue}
      </div>
    ),
  },
]

export function FinancialReportsPage() {
  const [activeReport, setActiveReport] = useState<ReportKind>('daily')
  const [result, setResult] = useState<ReportResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const reportSequence = useRef(0)
  const [reportDate, setReportDate] = useState(() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  })
  const [reportMonth, setReportMonth] = useState(() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  })
  const [selectedGroupId, setSelectedGroupId] = useState('')
  const [selectedYearId, setSelectedYearId] = useState('')
  const [selectedTermId, setSelectedTermId] = useState('')
  const [studentSearch, setStudentSearch] = useState('')
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [methodFrom, setMethodFrom] = useState('')
  const [methodTo, setMethodTo] = useState('')

  const classGroups = useClassGroups({ page: 1, perPage: 100 })
  const years = useAcademicYears({ page: 1, perPage: 100 })
  const yearOptions = years.data?.academic_years ?? []
  const selectedYear =
    yearOptions.find((year) => String(year.id) === selectedYearId) ??
    (yearOptions.find((year) => year.is_current) ?? yearOptions[0])
  const terms = useAcademicYearTerms(selectedYear?.id ?? null)
  const termOptions = terms.data?.academic_terms ?? []
  const selectedTerm =
    termOptions.find((term) => String(term.id) === selectedTermId) ??
    (termOptions.find((term) => term.is_current) ?? termOptions[0])
  const students = useStudents({
    search: studentSearch,
    status: '',
    sortBy: 'name',
    sortOrder: 'asc',
    page: 1,
    perPage: 100,
  })
  const studentOptions = students.data?.students ?? []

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
    if (students.error) {
      students.retry()
    }
  }

  async function loadReport<T extends ReportResult>(
    request: () => Promise<T>,
    fallback: string,
  ): Promise<void> {
    const requestId = ++reportSequence.current
    setError(null)
    setResult(null)
    setIsLoading(true)
    try {
      const report = await request()
      if (requestId === reportSequence.current) {
        setResult(report)
      }
    } catch (failure) {
      if (requestId === reportSequence.current) {
        setError(
          failure instanceof Error ? failure.message : fallback,
        )
      }
    } finally {
      if (requestId === reportSequence.current) {
        setIsLoading(false)
      }
    }
  }

  function submitDaily(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    void loadReport(
      async () => ({
        kind: 'daily',
        data: await getDailyPayments(reportDate),
      }),
      'The daily payment report could not be loaded.',
    )
  }

  function submitMonthly(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    void loadReport(
      async () => ({
        kind: 'monthly',
        data: await getMonthlyPayments(reportMonth),
      }),
      'The monthly payment report could not be loaded.',
    )
  }

  function submitClassGroup(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    const groupId = Number(selectedGroupId)
    if (!groupId || !selectedYear || !selectedTerm) {
      setError('Select a class group, academic year, and term.')
      setResult(null)
      return
    }
    void loadReport(
      async () => ({
        kind: 'class-group',
        data: await getClassGroupOutstanding(
          groupId,
          selectedYear.name,
          selectedTerm.name,
        ),
      }),
      'The class group outstanding report could not be loaded.',
    )
  }

  function submitStudent(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    const studentId = Number(selectedStudentId)
    if (
      !studentId ||
      !studentOptions.some((student) => student.id === studentId)
    ) {
      setError('Select a student from the search results.')
      setResult(null)
      return
    }
    void loadReport(
      async () => ({
        kind: 'student',
        data: await getStudentFinancialSummary(studentId),
      }),
      'The student financial summary could not be loaded.',
    )
  }

  function submitMethods(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    if (!methodFrom || !methodTo) {
      setError('Select both the start and end dates.')
      setResult(null)
      return
    }
    void loadReport(
      async () => ({
        kind: 'methods',
        data: await getPaymentMethodSummary(methodFrom, methodTo),
      }),
      'The payment method summary could not be loaded.',
    )
  }

  function selectReport(kind: ReportKind): void {
    reportSequence.current += 1
    setActiveReport(kind)
    setResult(null)
    setError(null)
    setIsLoading(false)
  }

  const groupLookupError =
    classGroups.error ?? years.error ?? terms.error
  const studentLookupError = students.error
  const lookupError =
    activeReport === 'class-group'
      ? groupLookupError
      : activeReport === 'student'
        ? studentLookupError
        : null
  const lookupsLoading =
    activeReport === 'class-group' &&
    (classGroups.isLoading || years.isLoading ||
      (selectedYear !== undefined && terms.isLoading))
      ? true
      : activeReport === 'student'
        ? students.isLoading
        : false

  return (
    <>
      <PageHeader
        eyebrow="Financial management"
        title="Financial reports"
        description="Request financial summaries calculated by the backend."
      />

      <nav
        aria-label="Financial report types"
        className="mb-5 flex flex-wrap gap-2"
      >
        {reportOptions.map((option) => (
          <Button
            aria-pressed={activeReport === option.kind}
            key={option.kind}
            size="sm"
            type="button"
            variant={activeReport === option.kind ? 'primary' : 'secondary'}
            onClick={() => selectReport(option.kind)}
          >
            {option.label}
          </Button>
        ))}
      </nav>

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

      <Card className="mb-5 p-4 sm:p-5">
        {activeReport === 'daily' && (
          <form
            className="flex flex-col gap-4 sm:flex-row sm:items-end"
            onSubmit={submitDaily}
          >
            <FormField htmlFor="daily-report-date" label="Payment date">
              <Input
                id="daily-report-date"
                name="date"
                onChange={(event) => setReportDate(event.currentTarget.value)}
                required
                type="date"
                value={reportDate}
              />
            </FormField>
            <Button disabled={isLoading} loading={isLoading} type="submit">
              Run daily report
            </Button>
          </form>
        )}
        {activeReport === 'monthly' && (
          <form
            className="flex flex-col gap-4 sm:flex-row sm:items-end"
            onSubmit={submitMonthly}
          >
            <FormField htmlFor="monthly-report-month" label="Payment month">
              <Input
                id="monthly-report-month"
                name="month"
                onChange={(event) => setReportMonth(event.currentTarget.value)}
                required
                type="month"
                value={reportMonth}
              />
            </FormField>
            <Button disabled={isLoading} loading={isLoading} type="submit">
              Run monthly report
            </Button>
          </form>
        )}
        {activeReport === 'class-group' && (
          <form
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
            onSubmit={submitClassGroup}
          >
            <FormField htmlFor="report-class-group" label="Class group">
              <Select
                disabled={classGroups.isLoading}
                id="report-class-group"
                onChange={(event) =>
                  setSelectedGroupId(event.currentTarget.value)
                }
                required
                value={selectedGroupId}
              >
                <option value="" disabled>
                  {classGroups.isLoading
                    ? 'Loading class groups…'
                    : 'Select a class group'}
                </option>
                {(classGroups.data?.data ?? []).map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name} ({group.code})
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField htmlFor="report-academic-year" label="Academic year">
              <Select
                disabled={years.isLoading}
                id="report-academic-year"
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
            <FormField htmlFor="report-academic-term" label="Term">
              <Select
                disabled={!selectedYear || terms.isLoading}
                id="report-academic-term"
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
            <div className="flex items-end">
              <Button
                disabled={isLoading || lookupsLoading || Boolean(lookupError)}
                loading={isLoading}
                type="submit"
              >
                Run outstanding report
              </Button>
            </div>
          </form>
        )}
        {activeReport === 'student' && (
          <form
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            onSubmit={submitStudent}
          >
            <FormField
              helperText="Search by student name or email."
              htmlFor="report-student-search"
              label="Find student"
            >
              <Input
                autoComplete="off"
                id="report-student-search"
                onChange={(event) => {
                  setStudentSearch(event.currentTarget.value)
                  setSelectedStudentId('')
                }}
                placeholder="Student name or email"
                type="search"
                value={studentSearch}
              />
            </FormField>
            <FormField htmlFor="report-student" label="Student">
              <Select
                disabled={students.isLoading}
                id="report-student"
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
            <div className="sm:col-span-2">
              <Button
                disabled={
                  isLoading || students.isLoading || Boolean(studentLookupError)
                }
                loading={isLoading}
                type="submit"
              >
                Run student summary
              </Button>
            </div>
          </form>
        )}
        {activeReport === 'methods' && (
          <form
            className="flex flex-col gap-4 sm:flex-row sm:items-end"
            onSubmit={submitMethods}
          >
            <FormField htmlFor="report-method-from" label="From">
              <Input
                id="report-method-from"
                onChange={(event) => setMethodFrom(event.currentTarget.value)}
                required
                type="date"
                value={methodFrom}
              />
            </FormField>
            <FormField htmlFor="report-method-to" label="To">
              <Input
                id="report-method-to"
                onChange={(event) => setMethodTo(event.currentTarget.value)}
                required
                type="date"
                value={methodTo}
              />
            </FormField>
            <Button disabled={isLoading} loading={isLoading} type="submit">
              Run method summary
            </Button>
          </form>
        )}
      </Card>

      {error && (
        <Card className="mb-5 p-5">
          <ErrorState
            title="Financial report could not be loaded"
            description={error}
          />
        </Card>
      )}
      {isLoading && (
        <Card className="p-5">
          <LoadingState label="Loading backend financial report…" />
        </Card>
      )}
      {!isLoading && !error && !result && (
        <Card className="p-5">
          <EmptyState
            title="Choose and run a report"
            description="Report figures are returned by the backend and displayed without recalculating totals in the frontend."
          />
        </Card>
      )}

      {!isLoading && result?.kind === 'daily' && (
        <div className="space-y-5">
          <Card className="overflow-hidden">
            <div className="border-b border-line px-4 py-3.5">
              <h2 className="font-semibold text-ink">
                Daily totals · {result.data.date}
              </h2>
            </div>
            {result.data.totals.length > 0 ? (
              <DataTable
                caption="Daily payment totals"
                columns={totalColumns}
                getRowKey={(row) => row.currency}
                rows={result.data.totals}
              />
            ) : (
              <EmptyState
                title="No payments on this date"
                description="The backend returned no payment totals for the selected date."
              />
            )}
          </Card>
          <Card className="overflow-hidden">
            <div className="border-b border-line px-4 py-3.5">
              <h2 className="font-semibold text-ink">Payment methods</h2>
            </div>
            {result.data.methods.length > 0 ? (
              <DataTable
                caption="Daily payments by method"
                columns={methodColumns}
                getRowKey={(row) => `${row.currency}-${row.method}`}
                rows={result.data.methods}
              />
            ) : (
              <EmptyState
                title="No method totals"
                description="No payment-method rows were returned for this date."
              />
            )}
          </Card>
        </div>
      )}

      {!isLoading && result?.kind === 'monthly' && (
        <div className="space-y-5">
          <Card className="overflow-hidden">
            <div className="border-b border-line px-4 py-3.5">
              <h2 className="font-semibold text-ink">
                Monthly totals · {result.data.month}
              </h2>
            </div>
            {result.data.totals.length > 0 ? (
              <DataTable
                caption="Monthly payment totals"
                columns={totalColumns}
                getRowKey={(row) => row.currency}
                rows={result.data.totals}
              />
            ) : (
              <EmptyState
                title="No payments in this month"
                description="The backend returned no monthly totals."
              />
            )}
          </Card>
          <Card className="overflow-hidden">
            <div className="border-b border-line px-4 py-3.5">
              <h2 className="font-semibold text-ink">Daily breakdown</h2>
            </div>
            {result.data.daily.length > 0 ? (
              <DataTable
                caption="Monthly daily payment breakdown"
                columns={[
                  {
                    key: 'date',
                    header: 'Date',
                    render: (row) => (
                      <span className="text-muted">{row.date}</span>
                    ),
                  },
                  ...totalColumns,
                ]}
                getRowKey={(row) => `${row.date}-${row.currency}`}
                rows={result.data.daily}
              />
            ) : (
              <EmptyState
                title="No daily breakdown"
                description="No daily payment rows were returned for this month."
              />
            )}
          </Card>
        </div>
      )}

      {!isLoading && result?.kind === 'class-group' && (
        <Card className="overflow-hidden">
          <div className="border-b border-line px-4 py-3.5">
            <h2 className="font-semibold text-ink">
              Outstanding balances · {result.data.academic_year} ·{' '}
              {result.data.term}
            </h2>
          </div>
          {result.data.students.length > 0 ? (
            <DataTable
              caption="Class group outstanding balances"
              columns={classGroupColumns}
              getRowKey={(row) => `${row.student_id}-${row.currency}`}
              rows={result.data.students}
            />
          ) : (
            <EmptyState
              title="No outstanding balances"
              description="The backend returned no unpaid invoice balances for this class group and period."
            />
          )}
        </Card>
      )}

      {!isLoading && result?.kind === 'student' && (
        <Card className="overflow-hidden">
          <div className="border-b border-line px-4 py-3.5">
            <h2 className="font-semibold text-ink">
              Financial summary · {result.data.student.name}
            </h2>
            <p className="mt-1 text-xs text-muted">
              Student #{result.data.student.id}
            </p>
          </div>
          {result.data.currencies.length > 0 ? (
            <DataTable
              caption="Student financial summary by currency"
              columns={studentSummaryColumns}
              getRowKey={(row) => row.currency}
              rows={result.data.currencies}
            />
          ) : (
            <EmptyState
              title="No issued invoice summary"
              description="The backend returned no financial summary for this student."
            />
          )}
        </Card>
      )}

      {!isLoading && result?.kind === 'methods' && (
        <Card className="overflow-hidden">
          <div className="border-b border-line px-4 py-3.5">
            <h2 className="font-semibold text-ink">
              Payment methods · {result.data.from} to {result.data.to}
            </h2>
          </div>
          {result.data.methods.length > 0 ? (
            <DataTable
              caption="Payments grouped by method and currency"
              columns={methodColumns}
              getRowKey={(row) => `${row.method}-${row.currency}`}
              rows={result.data.methods}
            />
          ) : (
            <EmptyState
              title="No payments in this date range"
              description="The backend returned no payment-method totals for the selected range."
            />
          )}
        </Card>
      )}
    </>
  )
}
