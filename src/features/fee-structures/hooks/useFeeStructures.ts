import { useCallback, useEffect, useState } from 'react'
import { getFeeStructures } from '../fee-structures-api'
import type { FeeStructureListQuery, FeeStructuresData } from '../types'

type FeeStructuresState =
  | { key: string; status: 'success'; data: FeeStructuresData }
  | { key: string; status: 'error'; message: string }

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'Fee structures could not be loaded. Please try again.'
}

export function useFeeStructures(query: FeeStructureListQuery) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<FeeStructuresState | null>(null)
  const key = JSON.stringify([
    query.classGroupId,
    query.academicYear,
    query.term,
    query.status,
    query.page,
    query.perPage,
    retryCount,
  ])
  const { classGroupId, academicYear, term, status, page, perPage } = query

  useEffect(() => {
    const controller = new AbortController()
    const request: FeeStructureListQuery = {
      classGroupId,
      academicYear,
      term,
      status,
      page,
      perPage,
    }

    void getFeeStructures(request, controller.signal).then(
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
  }, [key, classGroupId, academicYear, term, status, page, perPage])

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
