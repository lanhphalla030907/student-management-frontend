import { useCallback, useEffect, useMemo, useState } from 'react'
import { ApiError } from '../../../lib/api-client'
import { getParentAttendanceHistory } from '../parent-portal-api'
import {
  buildParentAttendanceFilters,
  buildParentHistoryKey,
  classifyParentApiStatus,
  deriveParentRequestView,
  type ParentRequestState,
} from '../utils'
import type {
  ParentAttendanceFilterState,
  ParentAttendanceFilters,
  ParentAttendanceHistoryQuery,
  ParentAttendanceHistoryResponse,
} from '../types'

export const PARENT_HISTORY_PER_PAGE = 20

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'The attendance history could not be loaded. Please try again.'
}

export function useParentAttendanceHistory({
  selectedChildId,
  filters,
  enabled = true,
}: {
  selectedChildId: number | null
  filters: ParentAttendanceFilterState
  enabled?: boolean
}) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<
    ParentRequestState<ParentAttendanceHistoryResponse> | null
  >(null)
  const [page, setPage] = useState(1)

  const { from, to, status } = filters

  // Memoise the parsed filters against their primitive values so the request
  // effect does not refetch on every render.
  const effectiveFilters = useMemo<ParentAttendanceFilters>(
    () => buildParentAttendanceFilters({ from, to, status }),
    [from, to, status],
  )

  // Pagination is reset by the page handlers whenever the selected child or a
  // history filter changes, matching the existing student history pattern.

  const hasContext =
    enabled && selectedChildId !== null && selectedChildId !== 0

  const historyKey = buildParentHistoryKey(
    selectedChildId,
    effectiveFilters,
    page,
    PARENT_HISTORY_PER_PAGE,
    retryCount,
  )

  useEffect(() => {
    if (!hasContext || selectedChildId === null || selectedChildId === 0) {
      return
    }

    const controller = new AbortController()
    const query: ParentAttendanceHistoryQuery = {
      childId: selectedChildId,
      filters: effectiveFilters,
      page,
      perPage: PARENT_HISTORY_PER_PAGE,
    }

    void getParentAttendanceHistory(query, controller.signal).then(
      (response) => {
        if (!controller.signal.aborted) {
          setState({ key: historyKey, status: 'success', data: response })
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            key: historyKey,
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
  }, [
    effectiveFilters,
    hasContext,
    historyKey,
    page,
    selectedChildId,
  ])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])

  const view = deriveParentRequestView(state, historyKey, hasContext)

  return {
    studentId: selectedChildId,
    page,
    setPage,
    history: view.data,
    errorKind: view.errorKind,
    errorMessage: view.errorMessage,
    isLoading: view.isLoading,
    retry,
  }
}
