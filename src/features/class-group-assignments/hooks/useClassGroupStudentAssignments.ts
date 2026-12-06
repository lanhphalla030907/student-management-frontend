import { useCallback, useEffect, useState } from 'react'

import { getClassGroupStudentAssignments } from '../class-group-assignments-api'
import type {
  ClassGroupStudentAssignmentListResponse,
  ClassGroupStudentAssignmentQuery,
} from '../types'

type AssignmentsState =
  | { key: string; status: 'success'; response: ClassGroupStudentAssignmentListResponse }
  | { key: string; status: 'error'; message: string }

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'The class group student assignments could not be loaded. Please try again.'
}

export function useClassGroupStudentAssignments(
  query: ClassGroupStudentAssignmentQuery,
  enabled = true,
) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<AssignmentsState | null>(null)
  const key = JSON.stringify([
    query.academicYearId ?? null,
    query.classGroupId ?? null,
    query.studentId ?? null,
    query.search ?? '',
    query.page,
    query.perPage,
    retryCount,
  ])
  const { academicYearId, classGroupId, studentId, search, page, perPage } = query

  useEffect(() => {
    if (!enabled) {
      return
    }

    const controller = new AbortController()
    const request: ClassGroupStudentAssignmentQuery = {
      academicYearId: academicYearId ?? null,
      classGroupId: classGroupId ?? null,
      studentId: studentId ?? null,
      search: search ?? '',
      page,
      perPage,
    }

    void getClassGroupStudentAssignments(request, controller.signal).then(
      (response) => {
        if (!controller.signal.aborted) {
          setState({ key, status: 'success', response })
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState({ key, status: 'error', message: getErrorMessage(error) })
        }
      },
    )

    return () => controller.abort()
  }, [enabled, key, academicYearId, classGroupId, studentId, search, page, perPage])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])
  const currentState = enabled && state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.response : null,
    error: currentState?.status === 'error' ? currentState.message : null,
    isLoading: enabled && currentState === null,
    retry,
  }
}