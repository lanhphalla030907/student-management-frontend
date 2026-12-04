import { useCallback, useEffect, useState } from 'react'
import { getFinancialDashboard } from '../financial-reports-api'
import type {
  FinancialDashboardQuery,
  FinancialDashboardReport,
} from '../types'

type FinancialDashboardState =
  | { key: string; status: 'success'; data: FinancialDashboardReport }
  | { key: string; status: 'error'; message: string }

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'Financial dashboard could not be loaded. Please try again.'
}

export function useFinancialDashboard(query: FinancialDashboardQuery = {}) {
  const { academicYearId, academicTermId, asOf } = query
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<FinancialDashboardState | null>(null)
  const key = JSON.stringify([
    academicYearId ?? null,
    academicTermId ?? null,
    asOf ?? null,
    retryCount,
  ])

  useEffect(() => {
    if (academicYearId === undefined) {
      return
    }

    const controller = new AbortController()
    void getFinancialDashboard(
      { academicYearId, academicTermId, asOf },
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
            message: getErrorMessage(error),
          })
        }
      },
    )

    return () => controller.abort()
  }, [key, academicYearId, academicTermId, asOf])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])
  const currentState = state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.data : null,
    error: currentState?.status === 'error' ? currentState.message : null,
    isLoading: academicYearId !== undefined && currentState === null,
    retry,
  }
}
