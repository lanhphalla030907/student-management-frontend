import { useCallback, useEffect, useState } from 'react'
import { isApiStatusError } from '../../auth/auth-errors'
import {
  getCourseOffering,
  getCourseOfferings,
} from '../course-offerings-api'
import type {
  CourseOffering,
  CourseOfferingsListQuery,
  CourseOfferingsResponse,
} from '../types'

type CourseOfferingsState =
  | { key: string; status: 'success'; response: CourseOfferingsResponse }
  | { key: string; status: 'error'; message: string }

type CourseOfferingState =
  | { key: string; status: 'success'; data: CourseOffering }
  | { key: string; status: 'error'; message: string }

function getErrorMessage(error: unknown, fallback: string): string {
  if (isApiStatusError(error, 403)) {
    return 'You do not have permission to view this course offering.'
  }

  if (isApiStatusError(error, 404)) {
    return 'This course offering could not be found. It may have been deleted.'
  }

  if (error instanceof Error) {
    return error.message
  }

  return fallback
}

export function useCourseOfferings(query: CourseOfferingsListQuery) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<CourseOfferingsState | null>(null)
  const academicYearId = query.academicYearId ?? null
  const enabled = query.enabled ?? true
  const { page, perPage } = query
  const key = JSON.stringify([academicYearId, page, perPage, retryCount])

  useEffect(() => {
    if (!enabled) {
      return
    }

    const controller = new AbortController()
    const request: CourseOfferingsListQuery = { academicYearId, page, perPage }

    void getCourseOfferings(request, controller.signal).then(
      (response) => {
        if (!controller.signal.aborted) {
          setState({ key, status: 'success', response })
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            key,
            status: 'error',
            message: getErrorMessage(
              error,
              'The course offerings could not be loaded. Please try again.',
            ),
          })
        }
      },
    )

    return () => controller.abort()
  }, [enabled, key, academicYearId, page, perPage])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])
  const currentState = enabled && state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.response : null,
    error: currentState?.status === 'error' ? currentState.message : null,
    isLoading: enabled && currentState === null,
    retry,
  }
}

export function useCourseOffering(courseOfferingId: number | null) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<CourseOfferingState | null>(null)
  const key = JSON.stringify([courseOfferingId, retryCount])

  useEffect(() => {
    if (courseOfferingId === null) {
      return
    }

    const controller = new AbortController()

    void getCourseOffering(courseOfferingId, controller.signal).then(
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
            message: getErrorMessage(
              error,
              'The course offering could not be loaded. Please try again.',
            ),
          })
        }
      },
    )

    return () => controller.abort()
  }, [key, courseOfferingId])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])
  const currentState = state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.data : null,
    error: currentState?.status === 'error' ? currentState.message : null,
    isLoading: courseOfferingId !== null && currentState === null,
    retry,
  }
}
