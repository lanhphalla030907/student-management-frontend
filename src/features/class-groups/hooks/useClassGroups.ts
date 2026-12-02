import { useCallback, useEffect, useState } from 'react'
import { getClassGroups } from '../class-groups-api'
import type {
  ClassGroupListQuery,
  ClassGroupListResponse,
} from '../types'

type ClassGroupsState =
  | { key: string; status: 'success'; response: ClassGroupListResponse }
  | { key: string; status: 'error'; message: string }

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'The class groups could not be loaded. Please try again.'
}

export function useClassGroups(query: ClassGroupListQuery) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<ClassGroupsState | null>(null)
  const key = JSON.stringify([query.page, query.perPage, retryCount])
  const { page, perPage } = query

  useEffect(() => {
    const controller = new AbortController()
    const request: ClassGroupListQuery = { page, perPage }

    void getClassGroups(request, controller.signal).then(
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
  }, [key, page, perPage])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])
  const currentState = state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.response : null,
    error: currentState?.status === 'error' ? currentState.message : null,
    isLoading: currentState === null,
    retry,
  }
}
