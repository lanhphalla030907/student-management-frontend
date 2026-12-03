import { useCallback, useEffect, useState } from 'react'
import {
  getHomeroomAssignment,
  getHomeroomAssignments,
} from '../homeroom-assignments-api'
import type {
  HomeroomAssignment,
  HomeroomAssignmentListData,
  HomeroomAssignmentListQuery,
} from '../types'

type HomeroomAssignmentsState =
  | { key: string; status: 'success'; data: HomeroomAssignmentListData }
  | { key: string; status: 'error'; message: string }

type HomeroomAssignmentState =
  | { key: string; status: 'success'; data: HomeroomAssignment }
  | { key: string; status: 'error'; message: string }

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error) {
    return error.message
  }

  return fallback
}

export function useHomeroomAssignments(query: HomeroomAssignmentListQuery) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<HomeroomAssignmentsState | null>(null)
  const { academicYearId, classGroupId, teacherId, page, perPage } = query
  const key = JSON.stringify([
    academicYearId,
    classGroupId,
    teacherId,
    page,
    perPage,
    retryCount,
  ])

  useEffect(() => {
    const controller = new AbortController()
    const request: HomeroomAssignmentListQuery = {
      academicYearId,
      classGroupId,
      teacherId,
      page,
      perPage,
    }

    void getHomeroomAssignments(request, controller.signal).then(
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
              'Homeroom assignments could not be loaded. Please try again.',
            ),
          })
        }
      },
    )

    return () => controller.abort()
  }, [key, academicYearId, classGroupId, teacherId, page, perPage])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])
  const currentState = state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.data : null,
    error: currentState?.status === 'error' ? currentState.message : null,
    isLoading: currentState === null,
    retry,
  }
}

export function useHomeroomAssignment(assignmentId: number | null) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<HomeroomAssignmentState | null>(null)
  const key = JSON.stringify([assignmentId, retryCount])

  useEffect(() => {
    if (assignmentId === null) {
      return
    }

    const controller = new AbortController()

    void getHomeroomAssignment(assignmentId, controller.signal).then(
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
              'The homeroom assignment could not be loaded. Please try again.',
            ),
          })
        }
      },
    )

    return () => controller.abort()
  }, [key, assignmentId])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])
  const currentState = state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.data : null,
    error: currentState?.status === 'error' ? currentState.message : null,
    isLoading: assignmentId !== null && currentState === null,
    retry,
  }
}
