import { useCallback, useEffect, useState } from 'react'
import { getFeeStructure } from '../fee-structures-api'
import type { FeeStructure } from '../types'

type FeeStructureState =
  | { key: string; status: 'success'; data: FeeStructure }
  | { key: string; status: 'error'; message: string }

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'The fee structure could not be loaded. Please try again.'
}

export function useFeeStructure(id: number | null) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<FeeStructureState | null>(null)
  const key = JSON.stringify([id, retryCount])

  useEffect(() => {
    if (id === null) {
      return
    }

    const controller = new AbortController()
    void getFeeStructure(id, controller.signal).then(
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
  }, [id, key])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])
  const currentState = state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.data : null,
    error: currentState?.status === 'error' ? currentState.message : null,
    isLoading: id !== null && currentState === null,
    retry,
  }
}
