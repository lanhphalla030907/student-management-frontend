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
