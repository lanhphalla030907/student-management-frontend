import { useCallback, useEffect, useState } from 'react'
import { ApiError } from '../../../lib/api-client'
import { getParentOutstandingBalance } from '../parent-portal-api'
import {
  buildParentOutstandingBalanceKey,
  classifyParentApiStatus,
  deriveParentRequestView,
  type ParentRequestState,
} from '../utils'
import type { ParentOutstandingBalance } from '../types'

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'The outstanding balance could not be loaded. Please try again.'
}

export function useParentOutstandingBalance({
  selectedChildId,
  enabled = true,
}: {
  selectedChildId: number | null
  enabled?: boolean
}) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<
    ParentRequestState<ParentOutstandingBalance> | null
  >(null)

  const hasContext =
    enabled && selectedChildId !== null && selectedChildId !== 0

  const key = buildParentOutstandingBalanceKey(selectedChildId, retryCount)

  useEffect(() => {
    if (!hasContext || selectedChildId === null || selectedChildId === 0) {
      return
    }

    const controller = new AbortController()

    void getParentOutstandingBalance(selectedChildId, controller.signal).then(
      (balance) => {
        if (!controller.signal.aborted) {
          setState({
            key,
            status: 'success',
            data: balance,
          })
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            key,
            status: 'error',
            kind: classifyParentApiStatus(
              error instanceof ApiError ? error.status : null,
            ),
            message: getErrorMessage(error),
          })
        }
      },
    )

    return () => controller.abort()
  }, [key, hasContext, selectedChildId])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])

  const view = deriveParentRequestView(state, key, hasContext)

  return {
    studentId: selectedChildId,
    balance: view.data ?? null,
    errorKind: view.errorKind,
    errorMessage: view.errorMessage,
    isLoading: view.isLoading,
    retry,
  }
}
