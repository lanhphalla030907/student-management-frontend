import type {
  ClassGroup,
  ClassGroupPagination,
} from '../class-groups/types'

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused'

export interface AttendanceRosterStudent {
  id: number
  name: string
  email: string
  status: string
}

export interface AttendanceRecord {
  id: number
  student?: Pick<AttendanceRosterStudent, 'id' | 'name' | 'email'>
  class_group?: Pick<ClassGroup, 'id' | 'name' | 'code'>
  attendance_date: string
  status: AttendanceStatus
  note: string | null
  recorded_by: {
    id: number
    name: string
    email: string
  } | null
  created_at: string
  updated_at: string
}

export interface AttendanceRosterItem {
  student: AttendanceRosterStudent
  attendance: AttendanceRecord | null
}

export interface AttendanceRosterQuery {
  classGroupId: number
  date: string
  page: number
  perPage: number
}

export interface AttendanceRosterResponse {
  class_group: Pick<ClassGroup, 'id' | 'name' | 'code'>
  date: string
  students: AttendanceRosterItem[]
  pagination: ClassGroupPagination
}

export interface AttendanceRecordInput {
  student_id: number
  status: AttendanceStatus
  note?: string
}

export interface BulkAttendanceInput {
  attendance_date: string
  records: AttendanceRecordInput[]
}

export interface BulkAttendanceResponse {
  attendances: AttendanceRecord[]
}

export interface UpdateAttendanceInput {
  status: AttendanceStatus
  note: string | null
}

export interface AttendanceDraft {
  status: AttendanceStatus | ''
  note: string
}

export interface DailyAttendanceSummaryQuery {
  classGroupId: number
  date: string
}

export interface DailyAttendanceSummaryCounts {
  present: number
  absent: number
  late: number
  excused: number
  total_records: number
  expected_active_students: number
  unrecorded_students: number
}

export interface DailyAttendanceSummaryResponse {
  class_group: Pick<ClassGroup, 'id' | 'name' | 'code'>
  date: string
  summary: DailyAttendanceSummaryCounts
}

export interface MonthlyAttendanceSummaryQuery {
  classGroupId: number
  month: string
}

export interface MonthlyAttendanceSummaryCounts {
  present: number
  absent: number
  late: number
  excused: number
  total_records: number
  attendance_percentage: number
}

export interface MonthlyDailyBreakdownItem {
  date: string
  present: number
  absent: number
  late: number
  excused: number
  total_records: number
}

export interface MonthlyAttendanceSummaryResponse {
  class_group: Pick<ClassGroup, 'id' | 'name' | 'code'>
  month: string
  summary: MonthlyAttendanceSummaryCounts
  daily_breakdown: MonthlyDailyBreakdownItem[]
}

export interface StudentAttendanceFilters {
  from?: string
  to?: string
  status?: string
  class_group_id?: number
  academic_year_id?: number
}

/**
 * Raw string values kept by the student history form. They are parsed into
 * {@link StudentAttendanceFilters} only when a request is built, so empty
 * form fields never reach the API as invalid values.
 */
export interface StudentAttendanceFilterState {
  from: string
  to: string
  status: string
  classGroupId: string
  academicYearId: string
}

export interface StudentAttendanceHistoryQuery {
  studentId: number
  filters: StudentAttendanceFilters
  page: number
  perPage: number
}

export interface StudentAttendanceHistoryResponse {
  student: {
    id: number
    name: string
    email: string | null
  }
  attendances: AttendanceRecord[]
  pagination: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
}

export interface StudentAttendanceStatisticsQuery {
  studentId: number
  filters: StudentAttendanceFilters
}

export interface StudentAttendanceStatisticsCounts {
  present: number
  absent: number
  late: number
  excused: number
  total_records: number
  attendance_percentage: number
}

export interface StudentAttendanceStatisticsResponse {
  student: {
    id: number
    name: string
    email: string | null
  }
  from: string | null
  to: string | null
  class_group_id: number | null
  summary: StudentAttendanceStatisticsCounts
}
