import { useCallback, useEffect, useMemo, useState } from 'react'
import { isApiStatusError } from '../../auth/auth-errors'
import { getStudentAttendanceStatistics } from '../attendance-api'
import {
  type StudentStatisticsState,
  buildStudentAttendanceFilters,
  deriveStudentStatisticsView,
  buildStudentStatisticsKey,
} from '../attendance-utils'
import type {
  StudentAttendanceFilterState,
  StudentAttendanceFilters,
  StudentAttendanceStatisticsQuery,
} from '../types'

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'The student attendance statistics could not be loaded. Please try again.'
}

export function useStudentAttendanceStatistics({
  selectedStudentId,
  filters,
  enabled = true,
}: {
  selectedStudentId: number | null
  filters: StudentAttendanceFilterState
  enabled?: boolean
}) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<StudentStatisticsState | null>(null)

  const {
    from,
    to,
    classGroupId,
    academicYearId,
  } = filters

  // The statistics endpoint does not accept a `status` filter, so it is
  // intentionally excluded here. The key below must match what is requested.
  const effectiveFilters = useMemo<StudentAttendanceFilters>(
    () =>
      buildStudentAttendanceFilters(
        { from, to, status: '', classGroupId, academicYearId },
        { includeStatus: false },
      ),
    [from, to, classGroupId, academicYearId],
  )

  const hasContext =
    enabled && selectedStudentId !== null && selectedStudentId !== 0

  const statisticsKey = buildStudentStatisticsKey(
    selectedStudentId,
    effectiveFilters,
    retryCount,
  )

  useEffect(() => {
    if (!hasContext || selectedStudentId === null || selectedStudentId === 0) {
      return
    }

    const controller = new AbortController()
    const query: StudentAttendanceStatisticsQuery = {
      studentId: selectedStudentId,
      filters: effectiveFilters,
    }

    void getStudentAttendanceStatistics(query, controller.signal).then(
      (response) => {
        if (!controller.signal.aborted) {
          setState({ key: statisticsKey, status: 'success', response })
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState(
            isApiStatusError(error, 403)
              ? {
                  key: statisticsKey,
                  status: 'forbidden',
                  message: getErrorMessage(error),
                }
              : {
                  key: statisticsKey,
                  status: 'error',
                  message: getErrorMessage(error),
                },
          )
        }
      },
    )

    return () => controller.abort()
  }, [effectiveFilters, hasContext, selectedStudentId, statisticsKey])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])

  const view = deriveStudentStatisticsView(state, statisticsKey, hasContext)

  return {
    studentId: selectedStudentId,
    ...view,
    retry,
  }
}
