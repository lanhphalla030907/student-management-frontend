import { useCallback, useEffect, useState } from 'react'
import { ApiError } from '../../../lib/api-client'
import { getParentAssessments } from '../parent-portal-api'
import {
  buildParentAssessmentsKey,
  classifyParentApiStatus,
  deriveParentRequestView,
  type ParentRequestState,
} from '../utils'
import type { ParentAssessment } from '../types'

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'The assessment results could not be loaded. Please try again.'
}

export function useParentAssessments({
  selectedChildId,
  enabled = true,
}: {
  selectedChildId: number | null
  enabled?: boolean
}) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<
    ParentRequestState<ParentAssessment[]> | null
  >(null)

  const hasContext =
    enabled && selectedChildId !== null && selectedChildId !== 0

  const assessmentsKey = buildParentAssessmentsKey(selectedChildId, retryCount)

  useEffect(() => {
    if (!hasContext || selectedChildId === null || selectedChildId === 0) {
      return
    }

    const controller = new AbortController()

    void getParentAssessments(selectedChildId, controller.signal).then(
      (assessments) => {
        if (!controller.signal.aborted) {
          setState({ key: assessmentsKey, status: 'success', data: assessments })
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            key: assessmentsKey,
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
  }, [assessmentsKey, hasContext, selectedChildId])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])

  const view = deriveParentRequestView(state, assessmentsKey, hasContext)

  return {
    studentId: selectedChildId,
    assessments: view.data,
    errorKind: view.errorKind,
    errorMessage: view.errorMessage,
    isLoading: view.isLoading,
    retry,
  }
}