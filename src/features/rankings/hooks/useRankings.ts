import { useCallback, useEffect, useState } from 'react'
import { ApiError } from '../../../lib/api-client'
import { getApiErrorDetails } from '../../auth/auth-errors'
import {
  getAnnualClassGroupRanking,
  getClassGroupRanking,
  getSubjectRanking,
} from '../rankings-api'
import type {
  AnnualClassGroupRankingQuery,
  AnnualClassGroupRankingResponse,
  ClassGroupRankingQuery,
  ClassGroupRankingResponse,
  SubjectRankingQuery,
  SubjectRankingResponse,
} from '../types'

export interface RankingErrorInfo {
  status: number | null
  title: string
  message: string
  fieldErrors: Record<string, string>
}

type QueryState<Response> =
  | { key: string; status: 'success'; response: Response }
  | { key: string; status: 'error'; error: RankingErrorInfo }

function toRankingError(error: unknown, fallbackMessage: string): RankingErrorInfo {
  if (error instanceof ApiError) {
    const details = getApiErrorDetails(error)

    if (error.status === 401) {
      return {
        status: 401,
        title: 'Authentication required',
        message: 'Your session is missing or has expired. Please sign in again.',
        fieldErrors: details.fieldErrors,
      }
    }

    if (error.status === 403) {
      return {
        status: 403,
        title: 'Access restricted',
        message:
          details.message ||
          'You do not have permission to view rankings for this selection.',
        fieldErrors: details.fieldErrors,
      }
    }

    if (error.status === 404) {
      return {
        status: 404,
        title: 'Record not found',
        message:
          details.message ||
          'The selected class group, course offering, or period was not found.',
        fieldErrors: details.fieldErrors,
      }
    }

    if (error.status === 422) {
      return {
        status: 422,
        title: 'Invalid ranking query',
        message: details.message || 'Check the selected filters and pagination values.',
        fieldErrors: details.fieldErrors,
      }
    }

    if (error.status >= 500) {
      return {
        status: error.status,
        title: 'Server error',
        message:
          'The server could not compute rankings right now. Please try again.',
        fieldErrors: {},
      }
    }

    return {
      status: error.status,
      title: 'Could not load rankings',
      message: details.message || fallbackMessage,
      fieldErrors: details.fieldErrors,
    }
  }

  return {
    status: null,
    title: 'Could not load rankings',
    message: error instanceof Error ? error.message : fallbackMessage,
    fieldErrors: {},
  }
}

export function useSubjectRanking(query: SubjectRankingQuery | null) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<QueryState<SubjectRankingResponse> | null>(
    null,
  )

  const courseOfferingId = query?.courseOfferingId ?? null
  const academicYearId = query?.academicYearId ?? null
  const academicTermId = query?.academicTermId ?? null
  const includeCompleted = query?.includeCompleted ?? false
  const page = query?.page ?? 1
  const perPage = query?.perPage ?? 50
  const enabled = courseOfferingId !== null && academicYearId !== null

  const key = JSON.stringify([
    'subject',
    courseOfferingId,
    academicYearId,
    academicTermId,
    includeCompleted,
    page,
    perPage,
    retryCount,
  ])

  useEffect(() => {
    if (!enabled || courseOfferingId === null || academicYearId === null) {
      return
    }

    const controller = new AbortController()
    void getSubjectRanking(
      {
        courseOfferingId,
        academicYearId,
        academicTermId,
        includeCompleted,
        page,
        perPage,
      },
      controller.signal,
    ).then(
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
            error: toRankingError(
              error,
              'Subject ranking could not be loaded.',
            ),
          })
        }
      },
    )

    return () => controller.abort()
  }, [
    enabled,
    courseOfferingId,
    academicYearId,
    academicTermId,
    includeCompleted,
    page,
    perPage,
    key,
  ])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])

  const currentState = enabled && state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.response : null,
    error: currentState?.status === 'error' ? currentState.error : null,
    isLoading: enabled && currentState === null,
    retry,
  }
}

export function useClassGroupRanking(query: ClassGroupRankingQuery | null) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] =
    useState<QueryState<ClassGroupRankingResponse> | null>(null)

  const classGroupId = query?.classGroupId ?? null
  const academicYearId = query?.academicYearId ?? null
  const academicTermId = query?.academicTermId ?? null
  const includeCompleted = query?.includeCompleted ?? false
  const page = query?.page ?? 1
  const perPage = query?.perPage ?? 50
  const enabled =
    classGroupId !== null && academicYearId !== null && academicTermId !== null

  const key = JSON.stringify([
    'class-semester',
    classGroupId,
    academicYearId,
    academicTermId,
    includeCompleted,
    page,
    perPage,
    retryCount,
  ])

  useEffect(() => {
    if (
      !enabled ||
      classGroupId === null ||
      academicYearId === null ||
      academicTermId === null
    ) {
      return
    }

    const controller = new AbortController()
    void getClassGroupRanking(
      {
        classGroupId,
        academicYearId,
        academicTermId,
        includeCompleted,
        page,
        perPage,
      },
      controller.signal,
    ).then(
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
            error: toRankingError(
              error,
              'Class group semester ranking could not be loaded.',
            ),
          })
        }
      },
    )

    return () => controller.abort()
  }, [
    enabled,
    classGroupId,
    academicYearId,
    academicTermId,
    includeCompleted,
    page,
    perPage,
    key,
  ])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])

  const currentState = enabled && state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.response : null,
    error: currentState?.status === 'error' ? currentState.error : null,
    isLoading: enabled && currentState === null,
    retry,
  }
}

export function useAnnualClassGroupRanking(
  query: AnnualClassGroupRankingQuery | null,
) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] =
    useState<QueryState<AnnualClassGroupRankingResponse> | null>(null)

  const classGroupId = query?.classGroupId ?? null
  const academicYearId = query?.academicYearId ?? null
  const includeCompleted = query?.includeCompleted ?? false
  const page = query?.page ?? 1
  const perPage = query?.perPage ?? 50
  const enabled = classGroupId !== null && academicYearId !== null

  const key = JSON.stringify([
    'class-annual',
    classGroupId,
    academicYearId,
    includeCompleted,
    page,
    perPage,
    retryCount,
  ])

  useEffect(() => {
    if (!enabled || classGroupId === null || academicYearId === null) {
      return
    }

    const controller = new AbortController()
    void getAnnualClassGroupRanking(
      {
        classGroupId,
        academicYearId,
        includeCompleted,
        page,
        perPage,
      },
      controller.signal,
    ).then(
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
            error: toRankingError(
              error,
              'Annual class group ranking could not be loaded.',
            ),
          })
        }
      },
    )

    return () => controller.abort()
  }, [
    enabled,
    classGroupId,
    academicYearId,
    includeCompleted,
    page,
    perPage,
    key,
  ])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])

  const currentState = enabled && state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.response : null,
    error: currentState?.status === 'error' ? currentState.error : null,
    isLoading: enabled && currentState === null,
    retry,
  }
}
