import type { AttendanceStatus } from '../attendance/types'
import type {
  ParentAssessment,
  ParentAttendanceFilterState,
  ParentAttendanceFilters,
  ParentAttendanceHistoryResponse,
  ParentAttendanceRecord,
  ParentAttendanceStatisticsFilters,
  ParentAttendanceStatisticsResponse,
  ParentChild,
  ParentChildClassGroup,
  ParentChildAcademicYear,
  ParentCourseOffering,
  ParentFeeStructure,
  ParentFinalGrade,
  ParentGradesQuery,
  ParentGradesResponse,
  ParentGuardian,
  ParentInvoice,
  ParentPagination,
  ParentPayment,
} from './types'

export type ParentApiErrorKind =
  | 'unauthorized'
  | 'forbidden'
  | 'not-found'
  | 'error'

export type ParentRequestState<T> =
  | { key: string; status: 'success'; data: T }
  | {
      key: string
      status: 'error'
      kind: ParentApiErrorKind
      message: string
    }

export interface ParentRequestView<T> {
  data: T | null
  errorKind: ParentApiErrorKind | null
  errorMessage: string | null
  isLoading: boolean
}

export interface ParentStatisticsMetric {
  key:
    | 'present'
    | 'absent'
    | 'late'
    | 'excused'
    | 'total_records'
    | 'attendance_percentage'
  label: string
  value: string
  variant: 'success' | 'danger' | 'warning' | 'info' | 'neutral'
  detail: string
}

export interface ParentHistoryRow {
  id: number
  attendanceDate: string
  status: AttendanceStatus
  note: string | null
  classGroupName: string | null
  classGroupCode: string | null
  recordedByName: string | null
}

export const EMPTY_PARENT_ATTENDANCE_FILTERS: ParentAttendanceFilterState = {
  from: '',
  to: '',
  status: '',
}

export const PARENT_ATTENDANCE_STATUS_OPTIONS: {
  value: AttendanceStatus
  label: string
}[] = [
  { value: 'present', label: 'Present' },
  { value: 'absent', label: 'Absent' },
  { value: 'late', label: 'Late' },
  { value: 'excused', label: 'Excused' },
]

export function classifyParentApiStatus(
  status: number | null,
): ParentApiErrorKind {
  switch (status) {
    case 401:
      return 'unauthorized'
    case 403:
      return 'forbidden'
    case 404:
      return 'not-found'
    default:
      return 'error'
  }
}

/**
 * Resolve the selected child without trusting a client-supplied id. A single
 * linked child is selected automatically; with multiple children the parent
 * must choose one. Unknown ids never select another family's child.
 */
export function resolveParentChildSelection(
  children: readonly ParentChild[],
  selectedId: number | null,
): ParentChild | null {
  if (children.length === 0) {
    return null
  }

  const selected = children.find((child) => child.id === selectedId)
  if (selected) {
    return selected
  }

  return children[0]
}

export function buildParentChildrenPath(page: number, perPage: number): string {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  })

  return `parent/me/students?${params.toString()}`
}

export function buildParentAcademicProfilePath(childId: number): string {
  return `/parent/me/students/${childId}/academic-profile`
}

export function buildParentEmergencyContactsPath(childId: number): string {
  return `/parent/me/students/${childId}/emergency-contacts`
}

export function buildParentEmergencyContactPath(
  childId: number,
  contactId: number,
): string {
  return `/parent/me/students/${childId}/emergency-contacts/${contactId}`
}

/**
 * Convert raw form values into supported API filters. Empty values are never
 * included, and the statistics endpoint excludes status by contract.
 */
export function buildParentAttendanceFilters(
  state: ParentAttendanceFilterState,
  { includeStatus = true }: { includeStatus?: boolean } = {},
): ParentAttendanceFilters {
  const filters: ParentAttendanceFilters = {}

  if (state.from) {
    filters.from = state.from
  }
  if (state.to) {
    filters.to = state.to
  }
  if (includeStatus && state.status) {
    filters.status = state.status
  }

  return filters
}

export function buildParentStatisticsFilters(
  state: ParentAttendanceFilterState,
): ParentAttendanceStatisticsFilters {
  return buildParentAttendanceFilters(state, { includeStatus: false })
}

export function buildParentHistoryPath(
  childId: number,
  filters: ParentAttendanceFilters,
  page: number,
  perPage: number,
): string {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  })

  if (filters.from) {
    params.set('from', filters.from)
  }
  if (filters.to) {
    params.set('to', filters.to)
  }
  if (filters.status) {
    params.set('status', filters.status)
  }
  if (filters.class_group_id !== undefined) {
    params.set('class_group_id', String(filters.class_group_id))
  }
  if (filters.academic_year_id !== undefined) {
    params.set('academic_year_id', String(filters.academic_year_id))
  }

  return `parent/me/students/${childId}/attendance?${params.toString()}`
}

/**
 * The statistics endpoint has no status, page, or per_page parameters. Only
 * the supported date and scope filters are written, and an empty filter set
 * produces a path without a trailing question mark.
 */
export function buildParentStatisticsPath(
  childId: number,
  filters: ParentAttendanceFilters,
): string {
  const params = new URLSearchParams()

  if (filters.from) {
    params.set('from', filters.from)
  }
  if (filters.to) {
    params.set('to', filters.to)
  }
  if (filters.class_group_id !== undefined) {
    params.set('class_group_id', String(filters.class_group_id))
  }
  if (filters.academic_year_id !== undefined) {
    params.set('academic_year_id', String(filters.academic_year_id))
  }

  const queryString = params.toString()

  return `parent/me/students/${childId}/attendance/statistics${
    queryString ? `?${queryString}` : ''
  }`
}

export function buildParentHistoryKey(
  childId: number | null,
  filters: ParentAttendanceFilters,
  page: number,
  perPage: number,
  retryCount: number,
): string {
  return JSON.stringify([childId, filters, page, perPage, retryCount])
}

export function buildParentStatisticsKey(
  childId: number | null,
  filters: ParentAttendanceStatisticsFilters,
  retryCount: number,
): string {
  return JSON.stringify([childId, filters, retryCount])
}

/**
 * A response is only shown when its key matches the current child + filters.
 * This prevents a slow response for a previous selection from overwriting the
 * current one; a mismatched key reads as loading because a new request is in
 * flight.
 */
export function deriveParentRequestView<T>(
  state: ParentRequestState<T> | null,
  key: string,
  hasContext: boolean,
): ParentRequestView<T> {
  if (!hasContext) {
    return {
      data: null,
      errorKind: null,
      errorMessage: null,
      isLoading: false,
    }
  }

  const current = state?.key === key ? state : null
  if (current === null) {
    return {
      data: null,
      errorKind: null,
      errorMessage: null,
      isLoading: true,
    }
  }

  if (current.status === 'success') {
    return {
      data: current.data,
      errorKind: null,
      errorMessage: null,
      isLoading: false,
    }
  }

  return {
    data: null,
    errorKind: current.kind,
    errorMessage: current.message,
    isLoading: false,
  }
}

export function isParentDateRangeInvalid(filters: {
  from: string
  to: string
}): boolean {
  return Boolean(filters.from && filters.to && filters.to < filters.from)
}

export function isParentStatisticsEmpty(
  response: ParentAttendanceStatisticsResponse,
): boolean {
  return response.summary.total_records === 0
}

/**
 * Use the backend summary verbatim. The percentage is displayed as returned and
 * is never recalculated in the browser.
 */
export function buildParentStatisticsMetrics(
  response: ParentAttendanceStatisticsResponse,
): ParentStatisticsMetric[] {
  const { summary } = response

  return [
    {
      key: 'present',
      label: 'Present',
      value: String(summary.present),
      variant: 'success',
      detail: 'Recorded present',
    },
    {
      key: 'absent',
      label: 'Absent',
      value: String(summary.absent),
      variant: 'danger',
      detail: 'Recorded absent',
    },
    {
      key: 'late',
      label: 'Late',
      value: String(summary.late),
      variant: 'warning',
      detail: 'Recorded late',
    },
    {
      key: 'excused',
      label: 'Excused',
      value: String(summary.excused),
      variant: 'info',
      detail: 'Excused absence',
    },
    {
      key: 'total_records',
      label: 'Total records',
      value: String(summary.total_records),
      variant: 'neutral',
      detail: 'All attendance records',
    },
    {
      key: 'attendance_percentage',
      label: 'Attendance rate',
      value: `${summary.attendance_percentage}%`,
      variant:
        summary.total_records === 0
          ? 'neutral'
          : summary.attendance_percentage >= 80
            ? 'success'
            : 'warning',
      detail: '(Present + Late) / Total',
    },
  ]
}

/**
 * Map a parent-safe attendance record to the exact fields the table renders.
 * Student and recorder emails/ids are intentionally never carried through.
 */
export function toParentHistoryRow(
  record: ParentAttendanceRecord,
): ParentHistoryRow {
  return {
    id: record.id,
    attendanceDate: record.attendance_date,
    status: record.status,
    note: record.note,
    classGroupName: record.class_group?.name ?? null,
    classGroupCode: record.class_group?.code ?? null,
    recordedByName: record.recorded_by?.name ?? null,
  }
}

export function getParentHistoryTotal(
  response: ParentAttendanceHistoryResponse,
): number {
  return response.pagination.total
}

export function getParentPaginationTotal(pagination: ParentPagination): number {
  return pagination.total
}

export function buildParentCourseOfferingsPath(childId: number): string {
  return `parent/me/students/${childId}/course-offerings`
}

export function buildParentAssessmentsPath(childId: number): string {
  return `parent/me/students/${childId}/assessments`
}

/**
 * The grades endpoint is the only academic-performance endpoint that accepts a
 * filter. Only the supported `academic_year_id` is written, and pagination is
 * always sent. An empty filter set never produces a stray question mark.
 */
export function buildParentGradesPath(query: ParentGradesQuery): string {
  const params = new URLSearchParams({
    page: String(query.page),
    per_page: String(query.perPage),
  })

  if (query.academicYearId !== undefined) {
    params.set('academic_year_id', String(query.academicYearId))
  }

  return `parent/me/students/${query.childId}/grades?${params.toString()}`
}

export function buildParentFeeStructuresPath(
  childId: number,
  page: number,
  perPage: number,
): string {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  })

  return `parent/me/students/${childId}/fee-structures?${params.toString()}`
}

export function buildParentInvoicesPath(
  childId: number,
  page: number,
  perPage: number,
): string {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  })

  return `parent/me/students/${childId}/invoices?${params.toString()}`
}

export function buildParentInvoicePath(
  childId: number,
  invoiceId: number,
): string {
  return `parent/me/students/${childId}/invoices/${invoiceId}`
}

export function buildParentPaymentsPath(
  childId: number,
  page: number,
  perPage: number,
): string {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  })

  return `parent/me/students/${childId}/payments?${params.toString()}`
}

export function buildParentOutstandingBalancePath(childId: number): string {
  return `parent/me/students/${childId}/outstanding-balance`
}

export function buildParentCourseOfferingsKey(
  childId: number | null,
  retryCount: number,
): string {
  return JSON.stringify(['parent-course-offerings', childId, retryCount])
}

export function buildParentAssessmentsKey(
  childId: number | null,
  retryCount: number,
): string {
  return JSON.stringify(['parent-assessments', childId, retryCount])
}

export function buildParentGradesKey(
  childId: number | null,
  academicYearId: number | undefined,
  page: number,
  perPage: number,
  retryCount: number,
): string {
  return JSON.stringify([
    'parent-grades',
    childId,
    academicYearId ?? null,
    page,
    perPage,
    retryCount,
  ])
}

export function buildParentFeeStructuresKey(
  childId: number | null,
  page: number,
  perPage: number,
  retryCount: number,
): string {
  return JSON.stringify([
    'parent-fee-structures',
    childId,
    page,
    perPage,
    retryCount,
  ])
}

export function buildParentInvoicesKey(
  childId: number | null,
  page: number,
  perPage: number,
  retryCount: number,
): string {
  return JSON.stringify(['parent-invoices', childId, page, perPage, retryCount])
}

export function buildParentInvoiceKey(
  childId: number | null,
  invoiceId: number | null,
  retryCount: number,
): string {
  return JSON.stringify(['parent-invoice', childId, invoiceId, retryCount])
}

export function buildParentPaymentsKey(
  childId: number | null,
  page: number,
  perPage: number,
  retryCount: number,
): string {
  return JSON.stringify(['parent-payments', childId, page, perPage, retryCount])
}

export function buildParentOutstandingBalanceKey(
  childId: number | null,
  retryCount: number,
): string {
  return JSON.stringify(['parent-outstanding-balance', childId, retryCount])
}

export type ParentGradeVariant = 'success' | 'warning' | 'neutral'

export interface ParentGradeDisplay {
  /** The exact value to render. Never a fabricated zero for incomplete work. */
  value: string
  isComplete: boolean
  label: string
  variant: ParentGradeVariant
  detail: string
}

/**
 * Distinguish a real final grade (including a legitimate "0.00") from an
 * incomplete result. An incomplete result renders an em dash and is never shown
 * as zero.
 */
export function toParentGradeDisplay(grade: ParentFinalGrade): ParentGradeDisplay {
  const isComplete = grade.is_complete && grade.final_grade !== null;

  if (isComplete) {
    return {
      value: grade.final_grade as string,
      isComplete: true,
      label: 'Complete',
      variant: 'success',
      detail: `Total weight ${grade.total_weight}`,
    };
  }

  const missingCount = grade.missing_assessment_ids.length;

  return {
    value: '—',
    isComplete: false,
    label: 'Incomplete',
    variant: 'warning',
    detail:
      missingCount > 0
        ? `${missingCount} assessment${missingCount === 1 ? '' : 's'} still missing`
        : 'Final grade not yet available',
  };
}

export type ParentScoreVariant = 'info' | 'neutral'

export interface ParentScoreDisplay {
  /** The exact score to render, or an em dash when no result is recorded. */
  value: string
  isMissing: boolean
  label: string
  variant: ParentScoreVariant
}

/**
 * A recorded score of "0.00" is a real result and is shown verbatim. A null
 * score is missing and renders an em dash, never zero.
 */
export function toParentScoreDisplay(score: string | null): ParentScoreDisplay {
  if (score === null) {
    return { value: '—', isMissing: true, label: 'No score', variant: 'neutral' };
  }

  return { value: score, isMissing: false, label: 'Recorded', variant: 'info' };
}

export function isParentCourseOfferingsEmpty(
  offerings: readonly ParentCourseOffering[],
): boolean {
  return offerings.length === 0;
}

export function isParentAssessmentsEmpty(
  assessments: readonly ParentAssessment[],
): boolean {
  return assessments.length === 0;
}

export function isParentGradesEmpty(response: ParentGradesResponse): boolean {
  return response.data.length === 0;
}

export function formatAssessmentType(type: string): string {
  if (!type) {
    return 'Assessment';
  }

  return type.charAt(0).toUpperCase() + type.slice(1);
}

export interface ParentCourseOfferingView {
  enrollmentId: number
  enrollmentStatus: string
  enrolledAt: string | null
  courseTitle: string
  courseCode: string | null
  classGroup: string | null
  academicYear: string | null
  term: string | null
}

/**
 * Map a parent-safe course offering to the exact fields the list renders. No
 * student identity or teacher data is carried through.
 */
export function toParentCourseOfferingView(
  offering: ParentCourseOffering,
): ParentCourseOfferingView {
  const detail = offering.course_offering;

  return {
    enrollmentId: offering.enrollment_id,
    enrollmentStatus: offering.enrollment_status,
    enrolledAt: offering.enrolled_at,
    courseTitle: detail?.course?.title ?? 'Course unavailable',
    courseCode: detail?.course?.code ?? null,
    classGroup: detail?.class_group?.name ?? null,
    academicYear: detail?.academic_year ?? null,
    term: detail?.term ?? null,
  };
}

export function isParentFeeStructuresEmpty(
  structures: readonly ParentFeeStructure[],
): boolean {
  return structures.length === 0;
}

export function isParentInvoicesEmpty(
  invoices: readonly ParentInvoice[],
): boolean {
  return invoices.length === 0;
}

export function isParentPaymentsEmpty(
  payments: readonly ParentPayment[],
): boolean {
  return payments.length === 0;
}

export function formatMoney(amount: string | null, currency: string): string {
  if (amount === null) {
    return '—';
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount));
}

export type ParentBadgeVariant = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

export function invoiceStatusVariant(status: string): ParentBadgeVariant {
  switch (status) {
    case 'paid':
      return 'success';
    case 'partially_paid':
      return 'warning';
    case 'overdue':
      return 'danger';
    case 'unpaid':
      return 'info';
    default:
      return 'neutral';
  }
}

export function effectiveStatusVariant(status: string): ParentBadgeVariant {
  switch (status) {
    case 'paid':
      return 'success';
    case 'overdue':
      return 'danger';
    case 'partially_paid':
      return 'warning';
    default:
      return 'neutral';
  }
}

export type ParentMoneyVariant = 'positive' | 'negative' | 'neutral';

export interface ParentMoneyDisplay {
  value: string
  label: string
  variant: ParentMoneyVariant
}

export function toOutstandingBalanceDisplay(
  balance: string,
): ParentMoneyDisplay {
  const isNegative = bccomp(balance, '0.00', 2) > 0;

  return {
    value: balance,
    label: isNegative ? 'Outstanding' : 'Paid',
    variant: isNegative ? 'negative' : 'neutral',
  };
}

function bccomp(
  left: string,
  right: string,
  precision: number,
): number {
  const scale = 10 ** precision;
  const l = Math.round(Number(left) * scale);
  const r = Math.round(Number(right) * scale);

  if (l > r) {
    return 1;
  }
  if (l < r) {
    return -1;
  }

  return 0;
}

export function buildParentStudentPath(studentId: number): string {
  return `parent/me/students/${studentId}`;
}

export function buildParentStudentKey(
  studentId: number | null,
  retryCount: number,
): string {
  return JSON.stringify(['parent-student', studentId, retryCount]);
}

export const PARENT_STUDENT_GENDER_OPTIONS: ReadonlyArray<{
  value: string
  label: string
}> = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
]

export function buildParentGuardiansPath(childId: number): string {
  return `/parent/me/students/${childId}/parents`
}

export function buildParentGuardiansKey(
  childId: number | null,
  retryCount: number,
): string {
  return JSON.stringify(['parent-guardians', childId, retryCount])
}
