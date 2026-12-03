import { useCallback, useEffect, useState } from 'react'
import {
  getAcademicYear,
  getAcademicYearTerms,
  getAcademicYears,
} from '../academic-periods-api'
import type {
  AcademicTermsData,
  AcademicYearData,
  AcademicYearsData,
} from '../types'

type AcademicYearsState =
  | { key: string; status: 'success'; response: AcademicYearsData }
  | { key: string; status: 'error'; message: string }
  | { key: string; status: 'loading' }

type AcademicYearState =
  | { key: string; status: 'success'; response: AcademicYearData }
  | { key: string; status: 'error'; message: string }
  | { key: string; status: 'loading' }

type AcademicYearTermsState =
  | { key: string; status: 'success'; response: AcademicTermsData }
  | { key: string; status: 'error'; message: string }
  | { key: string; status: 'loading' }

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error) {
    return error.message
  }

  return fallback
}

export function useAcademicYears(query: { page: number; perPage: number }) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<AcademicYearsState | null>(null)
  const key = JSON.stringify([query.page, query.perPage, retryCount])

  const { page, perPage } = query

  useEffect(() => {
    const controller = new AbortController()
    void getAcademicYears(perPage, controller.signal, page).then(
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
              'The academic years could not be loaded. Please try again.',
            ),
          })
        }
      },
    )

    return () => controller.abort()
  }, [key, page, perPage])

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

export function useAcademicYear(yearId: number | null) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<AcademicYearState | null>(null)
  const key = JSON.stringify([yearId, retryCount])

  useEffect(() => {
    if (yearId === null) {
      return
    }

    const controller = new AbortController()
    void getAcademicYear(yearId, controller.signal).then(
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
              'The academic year could not be loaded. Please try again.',
            ),
          })
        }
      },
    )

    return () => controller.abort()
  }, [key, yearId])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])
  const currentState = state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.response : null,
    error: currentState?.status === 'error' ? currentState.message : null,
    isLoading: yearId !== null && currentState === null,
    retry,
  }
}

export function useAcademicYearTerms(yearId: number | null) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<AcademicYearTermsState | null>(null)
  const key = JSON.stringify([yearId, retryCount])

  useEffect(() => {
    if (yearId === null) {
      return
    }

    const controller = new AbortController()
    void getAcademicYearTerms(yearId, controller.signal).then(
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
              'The academic terms could not be loaded. Please try again.',
            ),
          })
        }
      },
    )

    return () => controller.abort()
  }, [key, yearId])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])

  const currentState = state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.response : null,
    error: currentState?.status === 'error' ? currentState.message : null,
    isLoading: yearId !== null && currentState === null,
    retry,
  }
}