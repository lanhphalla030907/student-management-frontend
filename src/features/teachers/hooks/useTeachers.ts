import { useCallback, useEffect, useState } from 'react'
import { getTeachers } from '../teachers-api'
import type { TeacherListData, TeacherListQuery } from '../types'

type TeachersState =
  | { key: string; status: 'success'; data: TeacherListData }
  | { key: string; status: 'error'; message: string }

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'The teacher list could not be loaded. Please try again.'
}

export function useTeachers(query: TeacherListQuery) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<TeachersState | null>(null)
  const key = JSON.stringify([
    query.search,
    query.status,
    query.page,
    query.perPage,
    retryCount,
  ])
  const { search, status, page, perPage } = query

  useEffect(() => {
    const controller = new AbortController()
    const request: TeacherListQuery = { search, status, page, perPage }

    void getTeachers(request, controller.signal).then(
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
            message: getErrorMessage(error),
          })
        }
      },
    )

    return () => controller.abort()
  }, [key, search, status, page, perPage])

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
