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
  UpdateAttendanceInput,
} from './types'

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
