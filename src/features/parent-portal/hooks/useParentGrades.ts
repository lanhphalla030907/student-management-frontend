import { useCallback, useEffect, useState } from 'react'
import { ApiError } from '../../../lib/api-client'
import { getParentGrades } from '../parent-portal-api'
import {
  buildParentGradesKey,
  classifyParentApiStatus,
  deriveParentRequestView,
  type ParentRequestState,
} from '../utils'
import type { ParentGradesResponse } from '../types'

export const PARENT_GRADES_PER_PAGE = 100

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'The final grades could not be loaded. Please try again.'
}

export function useParentGrades({
  selectedChildId,
  academicYearId,
  enabled = true,
}: {
  selectedChildId: number | null
  academicYearId?: number
  enabled?: boolean
}) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<
    ParentRequestState<ParentGradesResponse> | null
  >(null)

  const hasContext =
    enabled && selectedChildId !== null && selectedChildId !== 0

  const gradesKey = buildParentGradesKey(
    selectedChildId,
    academicYearId,
    1,
    PARENT_GRADES_PER_PAGE,
    retryCount,
  )

  useEffect(() => {
    if (!hasContext || selectedChildId === null || selectedChildId === 0) {
      return
    }

    const controller = new AbortController()

    void getParentGrades(
      {
        childId: selectedChildId,
        page: 1,
        perPage: PARENT_GRADES_PER_PAGE,
        academicYearId,
      },
      controller.signal,
    ).then(
      (response) => {
        if (!controller.signal.aborted) {
          setState({ key: gradesKey, status: 'success', data: response })
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            key: gradesKey,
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
  }, [academicYearId, gradesKey, hasContext, selectedChildId])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])

  const view = deriveParentRequestView(state, gradesKey, hasContext)

  return {
    studentId: selectedChildId,
    grades: view.data,
    errorKind: view.errorKind,
    errorMessage: view.errorMessage,
    isLoading: view.isLoading,
    retry,
  }
}