import type { ClassGroup } from '../class-groups/types'
import type {
  AttendanceDraft,
  AttendanceStatus,
  DailyAttendanceSummaryQuery,
  DailyAttendanceSummaryResponse,
  MonthlyAttendanceSummaryQuery,
  MonthlyAttendanceSummaryResponse,
  MonthlyDailyBreakdownItem,
} from './types'

export interface DraftState {
  scope: string
  values: Record<number, AttendanceDraft>
}

export type DailySummaryState =
  | { key: string; status: 'success'; response: DailyAttendanceSummaryResponse }
  | { key: string; status: 'error'; message: string }
  | { key: string; status: 'forbidden'; message: string }

export function buildDailyAttendanceSummaryPath(
  query: DailyAttendanceSummaryQuery,
): string {
  const params = new URLSearchParams({
    date: query.date,
  })

  return `class-groups/${query.classGroupId}/attendance/summary?${params.toString()}`
}

export function buildDailySummaryKey(
  classGroupId: number | null,
  attendanceDate: string,
  retryCount: number,
): string {
  return JSON.stringify([classGroupId, attendanceDate, retryCount])
}

export function deriveDailySummaryView(
  state: DailySummaryState | null,
  summaryKey: string,
  hasContext: boolean,
): {
  dailySummary: DailyAttendanceSummaryResponse | null
  summaryError: string | null
  summaryForbidden: boolean
  summaryForbiddenMessage: string | null
  isLoadingSummary: boolean
} {
  if (!hasContext) {
    return {
      dailySummary: null,
      summaryError: null,
      summaryForbidden: false,
      summaryForbiddenMessage: null,
      isLoadingSummary: false,
    }
  }

  const current = state?.key === summaryKey ? state : null

  return {
    dailySummary: current?.status === 'success' ? current.response : null,
    summaryError: current?.status === 'error' ? current.message : null,
    summaryForbidden: current?.status === 'forbidden',
    summaryForbiddenMessage:
      current?.status === 'forbidden' ? current.message : null,
    isLoadingSummary: current === null,
  }
}

export interface DailySummaryMetric {
  key:
    | 'present'
    | 'absent'
    | 'late'
    | 'excused'
    | 'expected_active_students'
    | 'unrecorded_students'
  label: string
  value: number
  variant: 'success' | 'danger' | 'warning' | 'info' | 'neutral'
  detail: string
}

export function isDailySummaryEmpty(
  response: DailyAttendanceSummaryResponse,
): boolean {
  return (
    response.summary.total_records === 0 &&
    response.summary.expected_active_students === 0
  )
}

export function buildDailySummaryMetrics(
  response: DailyAttendanceSummaryResponse,
): DailySummaryMetric[] {
  const { summary } = response

  return [
    {
      key: 'present',
      label: 'Present',
      value: summary.present,
      variant: 'success',
      detail: 'Marked present',
    },
    {
      key: 'absent',
      label: 'Absent',
      value: summary.absent,
      variant: 'danger',
      detail: 'Marked absent',
    },
    {
      key: 'late',
      label: 'Late',
      value: summary.late,
      variant: 'warning',
      detail: 'Arrived late',
    },
    {
      key: 'excused',
      label: 'Excused',
      value: summary.excused,
      variant: 'info',
      detail: 'Excused absence',
    },
    {
      key: 'expected_active_students',
      label: 'Expected students',
      value: summary.expected_active_students,
      variant: 'neutral',
      detail: 'Active enrolled roster',
    },
    {
      key: 'unrecorded_students',
      label: 'Unrecorded students',
      value: summary.unrecorded_students,
      variant: summary.unrecorded_students > 0 ? 'warning' : 'success',
      detail: 'Pending status (not absent)',
    },
  ]
}

export type MonthlySummaryState =
  | { key: string; status: 'success'; response: MonthlyAttendanceSummaryResponse }
  | { key: string; status: 'error'; message: string }
  | { key: string; status: 'forbidden'; message: string }

export interface MonthlySummaryMetric {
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

export interface MonthlyCalendarDayRow {
  date: string
  dayNumber: number
  hasRecords: boolean
  present: number
  absent: number
  late: number
  excused: number
  total_records: number
}

export const MONTH_OPTIONS = [
  { value: '01', label: 'January' },
  { value: '02', label: 'February' },
  { value: '03', label: 'March' },
  { value: '04', label: 'April' },
  { value: '05', label: 'May' },
  { value: '06', label: 'June' },
  { value: '07', label: 'July' },
  { value: '08', label: 'August' },
  { value: '09', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' },
] as const

export function getYearOptions(centerYear: number): string[] {
  const years: string[] = []
  for (let year = centerYear + 1; year >= centerYear - 5; year -= 1) {
    years.push(String(year))
  }
  return years
}

export function buildMonthlyAttendanceSummaryPath(
  query: MonthlyAttendanceSummaryQuery,
): string {
  const params = new URLSearchParams({
    month: query.month,
  })

  return `class-groups/${query.classGroupId}/attendance/monthly-summary?${params.toString()}`
}

export function buildMonthlySummaryKey(
  classGroupId: number | null,
  month: string,
  retryCount: number,
): string {
  return JSON.stringify([classGroupId, month, retryCount])
}

export function deriveMonthlySummaryView(
  state: MonthlySummaryState | null,
  summaryKey: string,
  hasContext: boolean,
): {
  monthlySummary: MonthlyAttendanceSummaryResponse | null
  monthlyError: string | null
  monthlyForbidden: boolean
  monthlyForbiddenMessage: string | null
  isLoadingMonthly: boolean
} {
  if (!hasContext) {
    return {
      monthlySummary: null,
      monthlyError: null,
      monthlyForbidden: false,
      monthlyForbiddenMessage: null,
      isLoadingMonthly: false,
    }
  }

  const current = state?.key === summaryKey ? state : null

  return {
    monthlySummary: current?.status === 'success' ? current.response : null,
    monthlyError: current?.status === 'error' ? current.message : null,
    monthlyForbidden: current?.status === 'forbidden',
    monthlyForbiddenMessage:
      current?.status === 'forbidden' ? current.message : null,
    isLoadingMonthly: current === null,
  }
}

export function isMonthlySummaryEmpty(
  response: MonthlyAttendanceSummaryResponse,
): boolean {
  return response.summary.total_records === 0
}

export function buildMonthlySummaryMetrics(
  response: MonthlyAttendanceSummaryResponse,
): MonthlySummaryMetric[] {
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
      detail: `${response.daily_breakdown.length} recorded ${
        response.daily_breakdown.length === 1 ? 'day' : 'days'
      }`,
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

export function buildMonthlyCalendarDays(
  month: string,
  dailyBreakdown: readonly MonthlyDailyBreakdownItem[],
): MonthlyCalendarDayRow[] {
  const match = /^(\d{4})-(\d{2})$/.exec(month)
  if (!match) {
    return []
  }

  const year = Number(match[1])
  const monthNumber = Number(match[2])
  if (monthNumber < 1 || monthNumber > 12) {
    return []
  }

  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate()
  const byDate = new Map<string, MonthlyDailyBreakdownItem>()
  for (const item of dailyBreakdown) {
    byDate.set(item.date, item)
  }

  const rows: MonthlyCalendarDayRow[] = []
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = `${match[1]}-${match[2]}-${String(day).padStart(2, '0')}`
    const record = byDate.get(date)

    rows.push(
      record
        ? {
            date,
            dayNumber: day,
            hasRecords: true,
            present: record.present,
            absent: record.absent,
            late: record.late,
            excused: record.excused,
            total_records: record.total_records,
          }
        : {
            date,
            dayNumber: day,
            hasRecords: false,
            present: 0,
            absent: 0,
            late: 0,
            excused: 0,
            total_records: 0,
          },
    )
  }

  return rows
}

export interface RosterHeaderBadge {
  key: string
  label: string
  variant: 'info' | 'success' | 'warning' | 'neutral'
}

export function getRosterHeaderBadges({
  dailySummary,
  isLoadingSummary,
  isInactiveGroup,
}: {
  dailySummary: DailyAttendanceSummaryResponse | null
  isLoadingSummary: boolean
  isInactiveGroup: boolean
}): RosterHeaderBadge[] {
  if (dailySummary) {
    const badges: RosterHeaderBadge[] = [
      {
        key: 'count',
        label: isInactiveGroup
          ? `${dailySummary.summary.total_records} recorded`
          : `${dailySummary.summary.expected_active_students} expected`,
        variant: 'info',
      },
    ]

    if (!isInactiveGroup) {
      badges.push({
        key: 'status',
        label:
          dailySummary.summary.unrecorded_students === 0
            ? 'All recorded'
            : `${dailySummary.summary.unrecorded_students} unrecorded`,
        variant:
          dailySummary.summary.unrecorded_students === 0
            ? 'success'
            : 'warning',
      })
    }

    return badges
  }

  if (isLoadingSummary) {
    return [
      {
        key: 'count',
        label: 'Loading…',
        variant: 'neutral',
      },
    ]
  }

  return [
    {
      key: 'count',
      label: isInactiveGroup ? '— recorded' : '— expected',
      variant: 'neutral',
    },
  ]
}

export function isClassGroupActive(
  classGroup: Pick<ClassGroup, 'status'> | null | undefined,
): boolean {
  return classGroup?.status === 'active'
}

export function resolveInitialClassGroupId(
  classGroups: readonly Pick<ClassGroup, 'id' | 'status'>[],
  currentId: string,
): string {
  if (classGroups.some((group) => String(group.id) === currentId)) {
    return currentId
  }

  const firstActive = classGroups.find((group) => isClassGroupActive(group))
  const fallback = firstActive ?? classGroups[0]
  return fallback ? String(fallback.id) : ''
}

export function resolveNextStatus(
  currentValue: AttendanceStatus | '',
  clickedValue: AttendanceStatus,
  allowClear: boolean,
): AttendanceStatus | '' {
  if (currentValue === clickedValue) {
    return allowClear ? '' : currentValue
  }

  return clickedValue
}

export function clearSavedStudentDrafts(
  state: DraftState,
  scope: string,
  savedStudentIds: Iterable<number>,
): DraftState {
  if (state.scope !== scope) {
    return state
  }

  const clearedIds = new Set(savedStudentIds)
  if (clearedIds.size === 0) {
    return state
  }

  const nextValues: Record<number, AttendanceDraft> = {}
  for (const [idKey, draft] of Object.entries(state.values)) {
    const studentId = Number(idKey)
    if (!clearedIds.has(studentId)) {
      nextValues[studentId] = draft
    }
  }

  return {
    scope: state.scope,
    values: nextValues,
  }
}

export function clearUpdatedEditDraft(
  state: DraftState,
  scope: string,
  attendanceId: number,
): DraftState {
  if (state.scope !== scope || !Object.hasOwn(state.values, attendanceId)) {
    return state
  }

  const nextValues = { ...state.values }
  delete nextValues[attendanceId]

  return {
    scope: state.scope,
    values: nextValues,
  }
}

import type {
  StudentAttendanceHistoryResponse,
  StudentAttendanceStatisticsResponse,
  StudentAttendanceFilters,
  StudentAttendanceFilterState,
} from './types'

export type StudentHistoryState =
  | { key: string; status: 'success'; response: StudentAttendanceHistoryResponse }
  | { key: string; status: 'error'; message: string }
  | { key: string; status: 'forbidden'; message: string }

export type StudentStatisticsState =
  | { key: string; status: 'success'; response: StudentAttendanceStatisticsResponse }
  | { key: string; status: 'error'; message: string }
  | { key: string; status: 'forbidden'; message: string }

export interface StudentHistoryMetric {
  key: 'present' | 'absent' | 'late' | 'excused' | 'total_records' | 'attendance_percentage'
  label: string
  value: string
  variant: 'success' | 'danger' | 'warning' | 'info' | 'neutral'
  detail: string
}

export function buildStudentHistoryKey(
  studentId: number | null,
  filters: StudentAttendanceFilters,
  page: number,
  perPage: number,
  retryCount: number,
): string {
  return JSON.stringify([studentId, filters, page, perPage, retryCount])
}

/**
 * Convert raw form values into the filters the API accepts. Statistics does
 * not support a status filter, so callers pass `includeStatus: false` to match
 * the real endpoint contract and avoid a mismatched cache key.
 */
export function buildStudentAttendanceFilters(
  state: StudentAttendanceFilterState,
  { includeStatus = true }: { includeStatus?: boolean } = {},
): StudentAttendanceFilters {
  const filters: StudentAttendanceFilters = {}

  if (state.from) {
    filters.from = state.from
  }
  if (state.to) {
    filters.to = state.to
  }
  if (includeStatus && state.status) {
    filters.status = state.status
  }
  if (state.classGroupId) {
    filters.class_group_id = Number(state.classGroupId)
  }
  if (state.academicYearId) {
    filters.academic_year_id = Number(state.academicYearId)
  }

  return filters
}

/**
 * The backend rejects ranges where `to` is before `from`. Detect that here so
 * the form can explain the problem instead of firing an avoidable request.
 */
export function isStudentDateRangeInvalid(filters: {
  from: string
  to: string
}): boolean {
  return Boolean(filters.from && filters.to && filters.to < filters.from)
}

export function buildStudentStatisticsKey(
  studentId: number | null,
  filters: StudentAttendanceFilters,
  retryCount: number,
): string {
  return JSON.stringify([studentId, filters, retryCount])
}

export function deriveStudentHistoryView(
  state: StudentHistoryState | null,
  historyKey: string,
  hasContext: boolean,
): {
  studentHistory: StudentAttendanceHistoryResponse | null
  historyError: string | null
  historyForbidden: boolean
  historyForbiddenMessage: string | null
  isLoadingHistory: boolean
} {
  if (!hasContext) {
    return {
      studentHistory: null,
      historyError: null,
      historyForbidden: false,
      historyForbiddenMessage: null,
      isLoadingHistory: false,
    }
  }

  const current = state?.key === historyKey ? state : null

  return {
    studentHistory: current?.status === 'success' ? current.response : null,
    historyError: current?.status === 'error' ? current.message : null,
    historyForbidden: current?.status === 'forbidden',
    historyForbiddenMessage:
      current?.status === 'forbidden' ? current.message : null,
    isLoadingHistory: current === null,
  }
}

export function deriveStudentStatisticsView(
  state: StudentStatisticsState | null,
  statisticsKey: string,
  hasContext: boolean,
): {
  studentStatistics: StudentAttendanceStatisticsResponse | null
  statisticsError: string | null
  statisticsForbidden: boolean
  statisticsForbiddenMessage: string | null
  isLoadingStatistics: boolean
} {
  if (!hasContext) {
    return {
      studentStatistics: null,
      statisticsError: null,
      statisticsForbidden: false,
      statisticsForbiddenMessage: null,
      isLoadingStatistics: false,
    }
  }

  const current = state?.key === statisticsKey ? state : null

  return {
    studentStatistics: current?.status === 'success' ? current.response : null,
    statisticsError: current?.status === 'error' ? current.message : null,
    statisticsForbidden: current?.status === 'forbidden',
    statisticsForbiddenMessage:
      current?.status === 'forbidden' ? current.message : null,
    isLoadingStatistics: current === null,
  }
}

export function isStudentHistoryEmpty(
  response: StudentAttendanceHistoryResponse,
): boolean {
  return response.attendances.length === 0
}

export function buildStudentStatisticsMetrics(
  response: StudentAttendanceStatisticsResponse,
): StudentHistoryMetric[] {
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
