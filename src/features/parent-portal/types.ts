import type { AttendanceStatus } from '../attendance/types'

export interface ParentPagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface ParentChild {
  id: number
  name: string
  age: number | null
  status: string
  relationship_type: string
  is_primary: boolean
}

export interface ParentChildrenResponse {
  students: ParentChild[]
  pagination: ParentPagination
}

export interface ParentAttendanceClassGroup {
  id: number
  name: string
  code: string
}

export interface ParentAttendanceRecord {
  id: number
  attendance_date: string
  status: AttendanceStatus
  note: string | null
  class_group?: ParentAttendanceClassGroup
  recorded_by?: { name: string } | null
}

export interface ParentAttendanceHistoryResponse {
  student: {
    id: number
    name: string
  }
  attendances: ParentAttendanceRecord[]
  pagination: ParentPagination
}

export interface ParentAttendanceStatisticsSummary {
  present: number
  absent: number
  late: number
  excused: number
  total_records: number
  attendance_percentage: number
}

export interface ParentAttendanceStatisticsResponse {
  student: {
    id: number
    name: string
  }
  from: string | null
  to: string | null
  class_group_id: number | null
  summary: ParentAttendanceStatisticsSummary
}

export interface ParentAttendanceFilters {
  from?: string
  to?: string
  status?: string
  class_group_id?: number
  academic_year_id?: number
}

export type ParentAttendanceStatisticsFilters = Omit<
  ParentAttendanceFilters,
  'status'
>

/**
 * Raw form values. They are parsed into API filters only when a request is
 * built, so empty form fields never reach the backend as invalid values.
 */
export interface ParentAttendanceFilterState {
  from: string
  to: string
  status: string
}

export interface ParentAttendanceHistoryQuery {
  childId: number
  filters: ParentAttendanceFilters
  page: number
  perPage: number
}

export interface ParentAttendanceStatisticsQuery {
  childId: number
  filters: ParentAttendanceStatisticsFilters
}
