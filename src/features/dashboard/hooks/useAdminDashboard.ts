import { useCallback, useEffect, useState } from 'react'
import { getAdminDashboard } from '../dashboard-api'
import type {
  AdminDashboardQuery,
  AdminDashboardResponse,
} from '../types'

type AdminDashboardState =
  | { key: string; status: 'success'; data: AdminDashboardResponse }
  | { key: string; status: 'error'; message: string }

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'Admin dashboard could not be loaded. Please try again.'
}

export function useAdminDashboard(query: AdminDashboardQuery = {}) {
  const { period, academicYearId, academicTermId } = query
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<AdminDashboardState | null>(null)
  const key = JSON.stringify([
    period ?? null,
    academicYearId ?? null,
    academicTermId ?? null,
    retryCount,
  ])

  useEffect(() => {
    const controller = new AbortController()
    void getAdminDashboard(
      { period, academicYearId, academicTermId },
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
  }, [key, period, academicYearId, academicTermId])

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