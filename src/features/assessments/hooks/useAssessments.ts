import { useCallback, useEffect, useState } from 'react'
import { isApiStatusError } from '../../auth/auth-errors'
import {
  getAssessment,
  getAssessmentScores,
  getAssessments,
  getAllAssessmentScores,
} from '../assessments-api'
import type {
  Assessment,
  AssessmentListResponse,
  AssessmentScore,
  AssessmentScoresResponse,
} from '../types'

type AssessmentListState =
  | { key: string; status: 'success'; data: AssessmentListResponse }
  | { key: string; status: 'error'; message: string }

type AssessmentState =
  | { key: string; status: 'success'; data: Assessment }
  | { key: string; status: 'error'; message: string }

type AssessmentScoresState =
  | { key: string; status: 'success'; data: AssessmentScoresResponse }
  | { key: string; status: 'error'; message: string }

function getErrorMessage(error: unknown, fallback: string): string {
  if (isApiStatusError(error, 403)) {
    return error instanceof Error && error.message
      ? error.message
      : 'You do not have permission to access this assessment resource.'
  }

  if (isApiStatusError(error, 404)) {
    return error instanceof Error && error.message
      ? error.message
      : 'The requested assessment resource was not found.'
  }

  return error instanceof Error ? error.message : fallback
}

export function useAssessments(
  courseOfferingId: number | null,
  query: { page: number; perPage: number },
) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<AssessmentListState | null>(null)
  const { page, perPage } = query
  const key = JSON.stringify([courseOfferingId, page, perPage, retryCount])

  useEffect(() => {
    if (courseOfferingId === null) {
      return
    }

    const controller = new AbortController()
    void getAssessments(courseOfferingId, { page, perPage }, controller.signal).then(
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
              'Assessments could not be loaded. Please try again.',
            ),
          })
        }
      },
    )

    return () => controller.abort()
  }, [courseOfferingId, key, page, perPage])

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

export function useAssessment(assessmentId: number | null) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<AssessmentState | null>(null)
  const key = JSON.stringify([assessmentId, retryCount])

  useEffect(() => {
    if (assessmentId === null) {
      return
    }

    const controller = new AbortController()
    void getAssessment(assessmentId, controller.signal).then(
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
              'The assessment could not be loaded. Please try again.',
            ),
          })
        }
      },
    )

    return () => controller.abort()
  }, [assessmentId, key])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])
  const currentState = state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.data : null,
    error: currentState?.status === 'error' ? currentState.message : null,
    isLoading: assessmentId !== null && currentState === null,
    retry,
  }
}

export function useAssessmentScores(
  assessmentId: number | null,
  query: { page: number; perPage: number },
) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<AssessmentScoresState | null>(null)
  const { page, perPage } = query
  const key = JSON.stringify([assessmentId, page, perPage, retryCount])

  useEffect(() => {
    if (assessmentId === null) {
      return
    }

    const controller = new AbortController()
    void getAssessmentScores(
      assessmentId,
      { page, perPage },
      controller.signal,
    ).then(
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
              'Assessment scores could not be loaded. Please try again.',
            ),
          })
        }
      },
    )

    return () => controller.abort()
  }, [assessmentId, key, page, perPage])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])
  const currentState = state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.data : null,
    error: currentState?.status === 'error' ? currentState.message : null,
    isLoading: assessmentId !== null && currentState === null,
    retry,
  }
}

export function useAllAssessmentScores(assessmentId: number | null) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<
    | { key: string; status: 'success'; data: AssessmentScore[] }
    | { key: string; status: 'error'; message: string }
    | null
  >(null)
  const key = JSON.stringify([assessmentId, retryCount])

  useEffect(() => {
    if (assessmentId === null) {
      return
    }

    const controller = new AbortController()
    void getAllAssessmentScores(assessmentId, controller.signal).then(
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
              'Assessment scores could not be loaded. Please try again.',
            ),
          })
        }
      },
    )

    return () => controller.abort()
  }, [assessmentId, key])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])
  const currentState = state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.data : null,
    error: currentState?.status === 'error' ? currentState.message : null,
    isLoading: assessmentId !== null && currentState === null,
    retry,
  }
}
