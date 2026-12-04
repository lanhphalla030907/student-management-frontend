import { useCallback, useEffect, useMemo, useState } from 'react'
import { isApiStatusError } from '../../auth/auth-errors'
import { getStudentAttendanceHistory } from '../attendance-api'
import {
  type StudentHistoryState,
  buildStudentAttendanceFilters,
  deriveStudentHistoryView,
  buildStudentHistoryKey,
} from '../attendance-utils'
import type {
  StudentAttendanceFilterState,
  StudentAttendanceFilters,
  StudentAttendanceHistoryQuery,
} from '../types'

const HISTORY_PER_PAGE = 20

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'The student attendance history could not be loaded. Please try again.'
}

export function useStudentAttendanceHistory({
  selectedStudentId,
  filters,
  enabled = true,
}: {
  selectedStudentId: number | null
  filters: StudentAttendanceFilterState
  enabled?: boolean
}) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<StudentHistoryState | null>(null)
  const [page, setPage] = useState(1)

  const {
    from,
    to,
    status,
    classGroupId,
    academicYearId,
  } = filters

  // Memoise the parsed filters against their primitive form values. Without
  // this the filters object would get a new identity on every render and the
  // request effect below would refetch in a loop.
  const effectiveFilters = useMemo<StudentAttendanceFilters>(
    () =>
      buildStudentAttendanceFilters({
        from,
        to,
        status,
        classGroupId,
        academicYearId,
      }),
    [from, to, status, classGroupId, academicYearId],
  )

  const hasContext =
    enabled && selectedStudentId !== null && selectedStudentId !== 0

  const historyKey = buildStudentHistoryKey(
    selectedStudentId,
    effectiveFilters,
    page,
    HISTORY_PER_PAGE,
    retryCount,
  )

  useEffect(() => {
    if (!hasContext || selectedStudentId === null || selectedStudentId === 0) {
      return
    }

    const controller = new AbortController()
    const query: StudentAttendanceHistoryQuery = {
      studentId: selectedStudentId,
      filters: effectiveFilters,
      page,
      perPage: HISTORY_PER_PAGE,
    }

    void getStudentAttendanceHistory(query, controller.signal).then(
      (response) => {
        if (!controller.signal.aborted) {
          setState({ key: historyKey, status: 'success', response })
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState(
            isApiStatusError(error, 403)
              ? {
                  key: historyKey,
                  status: 'forbidden',
                  message: getErrorMessage(error),
                }
              : {
                  key: historyKey,
                  status: 'error',
                  message: getErrorMessage(error),
                },
          )
        }
      },
    )

    return () => controller.abort()
  }, [effectiveFilters, hasContext, historyKey, page, selectedStudentId])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])

  const changePage = useCallback((nextPage: number) => {
    setPage(nextPage)
  }, [])

  const view = deriveStudentHistoryView(state, historyKey, hasContext)

  return {
    studentId: selectedStudentId,
    page,
    setPage: changePage,
    ...view,
    retry,
  }
}
