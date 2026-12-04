import { useCallback, useEffect, useMemo, useState } from 'react'
import { ApiError } from '../../../lib/api-client'
import { getParentAttendanceStatistics } from '../parent-portal-api'
import {
  buildParentStatisticsFilters,
  buildParentStatisticsKey,
  classifyParentApiStatus,
  deriveParentRequestView,
  type ParentRequestState,
} from '../utils'
import type {
  ParentAttendanceFilterState,
  ParentAttendanceStatisticsFilters,
  ParentAttendanceStatisticsQuery,
  ParentAttendanceStatisticsResponse,
} from '../types'

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'The attendance statistics could not be loaded. Please try again.'
}

export function useParentAttendanceStatistics({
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
    ParentRequestState<ParentAttendanceStatisticsResponse> | null
  >(null)

  const { from, to } = filters

  // The statistics endpoint does not accept a status filter, so status is not
  // part of the request or its key. Changing history status must not refetch
  // statistics.
  const effectiveFilters = useMemo<ParentAttendanceStatisticsFilters>(
    () => buildParentStatisticsFilters({ from, to, status: '' }),
    [from, to],
  )

  const hasContext =
    enabled && selectedChildId !== null && selectedChildId !== 0

  const statisticsKey = buildParentStatisticsKey(
    selectedChildId,
    effectiveFilters,
    retryCount,
  )

  useEffect(() => {
    if (!hasContext || selectedChildId === null || selectedChildId === 0) {
      return
    }

    const controller = new AbortController()
    const query: ParentAttendanceStatisticsQuery = {
      childId: selectedChildId,
      filters: effectiveFilters,
    }

    void getParentAttendanceStatistics(query, controller.signal).then(
      (response) => {
        if (!controller.signal.aborted) {
          setState({ key: statisticsKey, status: 'success', data: response })
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            key: statisticsKey,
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
  }, [effectiveFilters, hasContext, selectedChildId, statisticsKey])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])

  const view = deriveParentRequestView(state, statisticsKey, hasContext)

  return {
    studentId: selectedChildId,
    statistics: view.data,
    errorKind: view.errorKind,
    errorMessage: view.errorMessage,
    isLoading: view.isLoading,
    retry,
  }
}
