import type { AttendanceStatus } from '../attendance/types'
import type {
  ParentAttendanceFilterState,
  ParentAttendanceFilters,
  ParentAttendanceHistoryResponse,
  ParentAttendanceRecord,
  ParentAttendanceStatisticsFilters,
  ParentAttendanceStatisticsResponse,
  ParentChild,
  ParentPagination,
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

  return children.length === 1 ? children[0] : null
}

export function buildParentChildrenPath(page: number, perPage: number): string {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  })

  return `parent/me/students?${params.toString()}`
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
