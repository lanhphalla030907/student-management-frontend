import { apiRequest } from '../../lib/api-client'
import type {
  ClassGroupListQuery,
  ClassGroupListResponse,
} from '../class-groups/types'
import type {
  AttendanceRosterQuery,
  AttendanceRosterResponse,
  AttendanceRecord,
  BulkAttendanceInput,
  BulkAttendanceResponse,
  DailyAttendanceSummaryQuery,
  DailyAttendanceSummaryResponse,
  MonthlyAttendanceSummaryQuery,
  MonthlyAttendanceSummaryResponse,
  UpdateAttendanceInput,
  StudentAttendanceHistoryQuery,
  StudentAttendanceHistoryResponse,
  StudentAttendanceStatisticsQuery,
  StudentAttendanceStatisticsResponse,
} from './types'
import {
  buildDailyAttendanceSummaryPath,
  buildMonthlyAttendanceSummaryPath,
} from './attendance-utils'

export function getTeacherClassGroups(
  query: ClassGroupListQuery,
  signal?: AbortSignal,
): Promise<ClassGroupListResponse> {
  const params = new URLSearchParams({
    page: String(query.page),
    per_page: String(query.perPage),
  })

  return apiRequest<ClassGroupListResponse>(
    `teacher/my-class-groups?${params.toString()}`,
    { signal },
  )
}

export function getClassGroupAttendance(
  query: AttendanceRosterQuery,
  signal?: AbortSignal,
): Promise<AttendanceRosterResponse> {
  const params = new URLSearchParams({
    date: query.date,
    page: String(query.page),
    per_page: String(query.perPage),
  })

  return apiRequest<AttendanceRosterResponse>(
    `class-groups/${query.classGroupId}/attendance?${params.toString()}`,
    { signal },
  )
}

export function recordClassGroupAttendance(
  classGroupId: number,
  input: BulkAttendanceInput,
): Promise<BulkAttendanceResponse> {
  return apiRequest<BulkAttendanceResponse>(
    `class-groups/${classGroupId}/attendance`,
    {
      method: 'POST',
      body: input,
    },
  )
}

export function updateAttendance(
  attendanceId: number,
  input: UpdateAttendanceInput,
): Promise<AttendanceRecord> {
  return apiRequest<AttendanceRecord>(`attendance/${attendanceId}`, {
    method: 'PATCH',
    body: input,
  })
}

export function getClassGroupDailySummary(
  query: DailyAttendanceSummaryQuery,
  signal?: AbortSignal,
): Promise<DailyAttendanceSummaryResponse> {
  return apiRequest<DailyAttendanceSummaryResponse>(
    buildDailyAttendanceSummaryPath(query),
    { signal },
  )
}

export function getClassGroupMonthlySummary(
  query: MonthlyAttendanceSummaryQuery,
  signal?: AbortSignal,
): Promise<MonthlyAttendanceSummaryResponse> {
  return apiRequest<MonthlyAttendanceSummaryResponse>(
    buildMonthlyAttendanceSummaryPath(query),
    { signal },
  )
}

export function getStudentAttendanceHistory(
  query: StudentAttendanceHistoryQuery,
  signal?: AbortSignal,
): Promise<StudentAttendanceHistoryResponse> {
  const params = new URLSearchParams({
    page: String(query.page),
    per_page: String(query.perPage),
  })

  if (query.filters.from) {
    params.set('from', query.filters.from)
  }
  if (query.filters.to) {
    params.set('to', query.filters.to)
  }
  if (query.filters.status) {
    params.set('status', query.filters.status)
  }
  if (query.filters.class_group_id !== undefined) {
    params.set('class_group_id', String(query.filters.class_group_id))
  }
  if (query.filters.academic_year_id !== undefined) {
    params.set('academic_year_id', String(query.filters.academic_year_id))
  }

  return apiRequest<StudentAttendanceHistoryResponse>(
    `students/${query.studentId}/attendance?${params.toString()}`,
    { signal },
  )
}

export function getStudentAttendanceStatistics(
  query: StudentAttendanceStatisticsQuery,
  signal?: AbortSignal,
): Promise<StudentAttendanceStatisticsResponse> {
  const params = new URLSearchParams()

  if (query.filters.from) {
    params.set('from', query.filters.from)
  }
  if (query.filters.to) {
    params.set('to', query.filters.to)
  }
  if (query.filters.class_group_id !== undefined) {
    params.set('class_group_id', String(query.filters.class_group_id))
  }
  if (query.filters.academic_year_id !== undefined) {
    params.set('academic_year_id', String(query.filters.academic_year_id))
  }

  const queryString = params.toString()

  return apiRequest<StudentAttendanceStatisticsResponse>(
    `students/${query.studentId}/attendance/statistics${
      queryString ? `?${queryString}` : ''
    }`,
    { signal },
  )
}
