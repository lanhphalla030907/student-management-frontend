import { useCallback, useEffect, useState } from 'react'
import { ApiError } from '../../../lib/api-client'
import { getParentCourseOfferings } from '../parent-portal-api'
import {
  buildParentCourseOfferingsKey,
  classifyParentApiStatus,
  deriveParentRequestView,
  type ParentRequestState,
} from '../utils'
import type { ParentCourseOffering } from '../types'

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'The course offerings could not be loaded. Please try again.'
}

export function useParentCourseOfferings({
  selectedChildId,
  enabled = true,
}: {
  selectedChildId: number | null
  enabled?: boolean
}) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<
    ParentRequestState<ParentCourseOffering[]> | null
  >(null)

  const hasContext =
    enabled && selectedChildId !== null && selectedChildId !== 0

  const courseOfferingsKey = buildParentCourseOfferingsKey(
    selectedChildId,
    retryCount,
  )

  useEffect(() => {
    if (!hasContext || selectedChildId === null || selectedChildId === 0) {
      return
    }

    const controller = new AbortController()

    void getParentCourseOfferings(selectedChildId, controller.signal).then(
      (offerings) => {
        if (!controller.signal.aborted) {
          setState({ key: courseOfferingsKey, status: 'success', data: offerings })
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            key: courseOfferingsKey,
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
  }, [courseOfferingsKey, hasContext, selectedChildId])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])

  const view = deriveParentRequestView(state, courseOfferingsKey, hasContext)

  return {
    studentId: selectedChildId,
    courseOfferings: view.data,
    errorKind: view.errorKind,
    errorMessage: view.errorMessage,
    isLoading: view.isLoading,
    retry,
  }
}