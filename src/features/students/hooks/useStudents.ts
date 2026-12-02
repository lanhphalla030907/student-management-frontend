import { useCallback, useEffect, useState } from 'react'
import { getStudents } from '../students-api'
import type { StudentListData, StudentListQuery } from '../types'

type StudentsState =
  | { key: string; status: 'success'; data: StudentListData }
  | { key: string; status: 'error'; message: string }

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'The student list could not be loaded. Please try again.'
}

export function useStudents(query: StudentListQuery) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<StudentsState | null>(null)
  const key = JSON.stringify([
    query.search,
    query.status,
    query.sortBy,
    query.sortOrder,
    query.page,
    query.perPage,
    retryCount,
  ])
  const { search, status, sortBy, sortOrder, page, perPage } = query

  useEffect(() => {
    const controller = new AbortController()
    const request: StudentListQuery = {
      search,
      status,
      sortBy,
      sortOrder,
      page,
      perPage,
    }

    void getStudents(request, controller.signal).then(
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
  }, [key, search, status, sortBy, sortOrder, page, perPage])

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
