import { useCallback, useEffect, useState } from 'react'
import {
  getCourseOfferingGrades,
  getStudentCourseOfferingGrade,
  getStudentGrades,
} from '../grades-api'
import type { FinalGrade, GradesListResponse } from '../types'

type GradesListState =
  | { key: string; status: 'success'; data: GradesListResponse }
  | { key: string; status: 'error'; message: string }

type GradeState =
  | { key: string; status: 'success'; data: FinalGrade }
  | { key: string; status: 'error'; message: string }

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback
}

export function useGrades(
  scope: 'student' | 'courseOffering',
  recordId: number | null,
  query: { page: number; perPage: number },
) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<GradesListState | null>(null)
  const { page, perPage } = query
  const key = JSON.stringify([scope, recordId, page, perPage, retryCount])

  useEffect(() => {
    if (recordId === null) {
      return
    }

    const controller = new AbortController()
    const load =
      scope === 'student'
        ? getStudentGrades(recordId, { page, perPage }, controller.signal)
        : getCourseOfferingGrades(
            recordId,
            { page, perPage },
            controller.signal,
          )

    void load.then(
      (data) => {
        if (!controller.signal.aborted) {
          setState({ key, status: 'success', data })
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            key,
            status: 'error',
            message: getErrorMessage(
              error,
              'Grades could not be loaded. Please try again.',
            ),
          })
        }
      },
    )

    return () => controller.abort()
  }, [key, page, perPage, recordId, scope])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])
  const currentState = state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.data : null,
    error: currentState?.status === 'error' ? currentState.message : null,
    isLoading: recordId !== null && currentState === null,
    retry,
  }
}

export function useGrade(
  studentId: number | null,
  courseOfferingId: number | null,
) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<GradeState | null>(null)
  const key = JSON.stringify([studentId, courseOfferingId, retryCount])

  useEffect(() => {
    if (studentId === null || courseOfferingId === null) {
      return
    }

    const controller = new AbortController()
    void getStudentCourseOfferingGrade(
      studentId,
      courseOfferingId,
      controller.signal,
    ).then(
      (data) => {
        if (!controller.signal.aborted) {
          setState({ key, status: 'success', data })
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            key,
            status: 'error',
            message: getErrorMessage(
              error,
              'The final grade could not be loaded. Please try again.',
            ),
          })
        }
      },
    )

    return () => controller.abort()
  }, [courseOfferingId, key, studentId])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])
  const currentState = state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.data : null,
    error: currentState?.status === 'error' ? currentState.message : null,
    isLoading:
      studentId !== null &&
      courseOfferingId !== null &&
      currentState === null,
    retry,
  }
}
