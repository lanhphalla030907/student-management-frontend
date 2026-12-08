import { useCallback, useEffect, useState } from 'react'
import { getClassGroupTimetable, getTeacherTimetable, getParentChildTimetable } from '../timetable-api'
import type { TimetableSlotResponse } from '../types'

type TimetableState =
  | { key: string; status: 'success'; response: TimetableSlotResponse }
  | { key: string; status: 'error'; message: string }

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'The timetable could not be loaded. Please try again.'
}

export function useClassGroupTimetable(
  classGroupId: number | null,
  query: {
    dayOfWeek?: number | null
    academicYear?: string | null
    term?: string | null
    enabled?: boolean
  },
) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<TimetableState | null>(null)
  const enabled = query.enabled ?? true
  const dayOfWeek = query.dayOfWeek ?? null
  const academicYear = query.academicYear ?? null
  const term = query.term ?? null
  const key = JSON.stringify([classGroupId, dayOfWeek, academicYear, term, retryCount])

  useEffect(() => {
    if (!enabled || classGroupId === null) {
      return
    }

    const controller = new AbortController()

    void getClassGroupTimetable(classGroupId, { dayOfWeek, academicYear, term }, controller.signal).then(
      (response) => {
        if (!controller.signal.aborted) {
          setState({ key, status: 'success', response })
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            key,
            status: 'error',
            message: getErrorMessage(error),
          })
        }
      },
    )

    return () => controller.abort()
  }, [enabled, key, classGroupId, dayOfWeek, academicYear, term])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])
  const currentState = enabled && state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.response : null,
    error: currentState?.status === 'error' ? currentState.message : null,
    isLoading: enabled && classGroupId !== null && currentState === null,
    retry,
  }
}

export interface TeacherTimetableData {
  teacher: {
    id: number
    user_id: number | null
    employee_id: string | null
    first_name: string | null
    last_name: string | null
    email: string | null
  }
  timetable_slots: {
    id: number
    day_of_week: number
    day_name: string
    start_time: string
    end_time: string
    room: string | null
    course_offering: {
      id: number
      academic_year: string
      term: string | null
      status: string
      course: {
        id: number
        title: string | null
        code: string | null
      }
      class_group: {
        id: number
        name: string | null
        code: string | null
      }
    }
    teacher: {
      id: number
      employee_id: string | null
      first_name: string | null
      last_name: string | null
      email: string | null
    }
    created_at: string
    updated_at: string
  }[]
}

type TeacherTimetableState =
  | { key: string; status: 'success'; response: TeacherTimetableData }
  | { key: string; status: 'error'; message: string }

export function useTeacherTimetable(
  teacherId: number | null,
  query: {
    dayOfWeek?: number | null
    academicYear?: string | null
    term?: string | null
    enabled?: boolean
  },
) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<TeacherTimetableState | null>(null)
  const enabled = query.enabled ?? true
  const dayOfWeek = query.dayOfWeek ?? null
  const academicYear = query.academicYear ?? null
  const term = query.term ?? null
  const key = JSON.stringify([teacherId, dayOfWeek, academicYear, term, retryCount])

  useEffect(() => {
    if (!enabled || teacherId === null) {
      return
    }

    const controller = new AbortController()

    void getTeacherTimetable(teacherId, { dayOfWeek, academicYear, term }, controller.signal).then(
      (response) => {
        if (!controller.signal.aborted) {
          setState({ key, status: 'success', response })
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            key,
            status: 'error',
            message: getErrorMessage(error),
          })
        }
      },
    )

    return () => controller.abort()
  }, [enabled, key, teacherId, dayOfWeek, academicYear, term])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])
  const currentState = enabled && state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.response : null,
    error: currentState?.status === 'error' ? currentState.message : null,
    isLoading: enabled && teacherId !== null && currentState === null,
    retry,
  }
}

export interface ParentChildTimetableData {
  student: {
    id: number
    name: string
    student_code: string | null
  }
  class_group: {
    id: number
    name: string | null
    code: string | null
  } | null
  timetable_slots: {
    id: number
    day_of_week: number
    day_name: string
    start_time: string
    end_time: string
    room: string | null
    course_offering: {
      id: number
      academic_year: string
      term: string | null
      status: string
      course: {
        id: number
        title: string | null
        code: string | null
      }
      class_group: {
        id: number
        name: string | null
        code: string | null
      }
    }
    teacher: {
      id: number
      employee_id: string | null
      first_name: string | null
      last_name: string | null
      email: string | null
    }
    created_at: string
    updated_at: string
  }[]
}

type ParentChildTimetableState =
  | { key: string; status: 'success'; response: ParentChildTimetableData }
  | { key: string; status: 'error'; message: string }

export function useParentChildTimetable(
  studentId: number | null,
  query: {
    dayOfWeek?: number | null
    academicYear?: string | null
    term?: string | null
    enabled?: boolean
  },
) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<ParentChildTimetableState | null>(null)
  const enabled = query.enabled ?? true
  const dayOfWeek = query.dayOfWeek ?? null
  const academicYear = query.academicYear ?? null
  const term = query.term ?? null
  const key = JSON.stringify([studentId, dayOfWeek, academicYear, term, retryCount])

  useEffect(() => {
    if (!enabled || studentId === null) {
      return
    }

    const controller = new AbortController()

    void getParentChildTimetable(studentId, { dayOfWeek, academicYear, term }, controller.signal).then(
      (response) => {
        if (!controller.signal.aborted) {
          setState({ key, status: 'success', response })
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            key,
            status: 'error',
            message: getErrorMessage(error),
          })
        }
      },
    )

    return () => controller.abort()
  }, [enabled, key, studentId, dayOfWeek, academicYear, term])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])
  const currentState = enabled && state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.response : null,
    error: currentState?.status === 'error' ? currentState.message : null,
    isLoading: enabled && studentId !== null && currentState === null,
    retry,
  }
}
