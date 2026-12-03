import { useCallback, useEffect, useState } from 'react'
import {
  getCourseOfferingEnrollments,
  getEnrollments,
} from '../enrollments-api'
import type {
  CourseOfferingEnrollmentListResponse,
  CourseOfferingEnrollmentQuery,
  EnrollmentListQuery,
  EnrollmentListResponse,
} from '../types'

type EnrollmentsState =
  | { key: string; status: 'success'; response: EnrollmentListResponse }
  | { key: string; status: 'error'; message: string }

type CourseOfferingEnrollmentsState =
  | {
      key: string
      status: 'success'
      response: CourseOfferingEnrollmentListResponse
    }
  | { key: string; status: 'error'; message: string }

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'The enrollment list could not be loaded. Please try again.'
}

export function useEnrollments(query: EnrollmentListQuery) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<EnrollmentsState | null>(null)
  const key = JSON.stringify([
    query.courseOfferingId,
    query.status,
    query.page,
    query.perPage,
    retryCount,
  ])
  const { courseOfferingId, status, page, perPage } = query

  useEffect(() => {
    const controller = new AbortController()
    const request: EnrollmentListQuery = {
      courseOfferingId,
      status,
      page,
      perPage,
    }

    void getEnrollments(request, controller.signal).then(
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
            message: getErrorMessage(error),
          })
        }
      },
    )

    return () => controller.abort()
  }, [key, courseOfferingId, status, page, perPage])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])
  const currentState = state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.response : null,
    error: currentState?.status === 'error' ? currentState.message : null,
    isLoading: currentState === null,
    retry,
  }
}

export function useCourseOfferingEnrollments(
  query: CourseOfferingEnrollmentQuery | null,
) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<CourseOfferingEnrollmentsState | null>(null)
  const key = JSON.stringify([
    query?.courseOfferingId,
    query?.search,
    query?.status,
    query?.page,
    query?.perPage,
    retryCount,
  ])
  const courseOfferingId = query?.courseOfferingId ?? null
  const search = query?.search ?? ''
  const status = query?.status ?? ''
  const page = query?.page ?? 1
  const perPage = query?.perPage ?? 10

  useEffect(() => {
    if (courseOfferingId === null) {
      return
    }

    const controller = new AbortController()
    const request: CourseOfferingEnrollmentQuery = {
      courseOfferingId,
      search,
      status,
      page,
      perPage,
    }
    void getCourseOfferingEnrollments(request, controller.signal).then(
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
            message: getErrorMessage(error),
          })
        }
      },
    )

    return () => controller.abort()
  }, [key, courseOfferingId, search, status, page, perPage])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])
  const currentState = state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.response : null,
    error: currentState?.status === 'error' ? currentState.message : null,
    isLoading: query !== null && currentState === null,
    retry,
  }
}
