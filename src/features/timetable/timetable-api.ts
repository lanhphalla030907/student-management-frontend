import { apiRequest } from '../../lib/api-client'
import type {
  TimetableSlot,
  TimetableSlotInput,
  TimetableSlotUpdateInput,
  TimetableSlotResponse,
  ParentChildTimetableResponse,
} from './types'

export function getClassGroupTimetable(
  classGroupId: number,
  query?: {
    dayOfWeek?: number | null
    academicYear?: string | null
    term?: string | null
  },
  signal?: AbortSignal,
): Promise<TimetableSlotResponse> {
  const params = new URLSearchParams()

  if (query?.dayOfWeek !== null && query?.dayOfWeek !== undefined) {
    params.set('day_of_week', String(query.dayOfWeek))
  }
  if (query?.academicYear !== null && query?.academicYear !== undefined) {
    params.set('academic_year', query.academicYear)
  }
  if (query?.term !== null && query?.term !== undefined) {
    params.set('term', query.term)
  }

  const queryString = params.toString()
  const path = queryString
    ? `class-groups/${classGroupId}/timetable?${queryString}`
    : `class-groups/${classGroupId}/timetable`

  return apiRequest<TimetableSlotResponse>(path, { signal })
}

export function getTeacherTimetable(
  teacherId: number,
  query?: {
    dayOfWeek?: number | null
    academicYear?: string | null
    term?: string | null
  },
  signal?: AbortSignal,
): Promise<{
  teacher: {
    id: number
    user_id: number | null
    employee_id: string | null
    first_name: string | null
    last_name: string | null
    email: string | null
  }
  timetable_slots: TimetableSlot[]
}> {
  const params = new URLSearchParams()

  if (query?.dayOfWeek !== null && query?.dayOfWeek !== undefined) {
    params.set('day_of_week', String(query.dayOfWeek))
  }
  if (query?.academicYear !== null && query?.academicYear !== undefined) {
    params.set('academic_year', query.academicYear)
  }
  if (query?.term !== null && query?.term !== undefined) {
    params.set('term', query.term)
  }

  const queryString = params.toString()
  const path = queryString
    ? `teachers/${teacherId}/timetable?${queryString}`
    : `teachers/${teacherId}/timetable`

  return apiRequest<{
    teacher: {
      id: number
      user_id: number | null
      employee_id: string | null
      first_name: string | null
      last_name: string | null
      email: string | null
    }
    timetable_slots: TimetableSlot[]
  }>(path, { signal })
}

export function createTimetableSlot(
  courseOfferingId: number,
  input: TimetableSlotInput,
): Promise<TimetableSlot> {
  return apiRequest<TimetableSlot>(
    `course-offerings/${courseOfferingId}/timetable`,
    {
      method: 'POST',
      body: input,
    },
  )
}

export function getTimetableSlot(
  id: number,
  signal?: AbortSignal,
): Promise<TimetableSlot> {
  return apiRequest<TimetableSlot>(`timetable-slots/${id}`, { signal })
}

export function updateTimetableSlot(
  id: number,
  input: TimetableSlotUpdateInput,
): Promise<TimetableSlot> {
  return apiRequest<TimetableSlot>(`timetable-slots/${id}`, {
    method: 'PUT',
    body: input,
  })
}

export function deleteTimetableSlot(id: number): Promise<null> {
  return apiRequest<null>(`timetable-slots/${id}`, {
    method: 'DELETE',
  })
}

export function getParentChildTimetable(
  studentId: number,
  query?: {
    dayOfWeek?: number | null
    academicYear?: string | null
    term?: string | null
  },
  signal?: AbortSignal,
): Promise<ParentChildTimetableResponse> {
  const params = new URLSearchParams()

  if (query?.dayOfWeek !== null && query?.dayOfWeek !== undefined) {
    params.set('day_of_week', String(query.dayOfWeek))
  }
  if (query?.academicYear !== null && query?.academicYear !== undefined) {
    params.set('academic_year', query.academicYear)
  }
  if (query?.term !== null && query?.term !== undefined) {
    params.set('term', query.term)
  }

  const queryString = params.toString()
  const path = queryString
    ? `parent/me/students/${studentId}/timetable?${queryString}`
    : `parent/me/students/${studentId}/timetable`

  return apiRequest<ParentChildTimetableResponse>(path, { signal })
}
