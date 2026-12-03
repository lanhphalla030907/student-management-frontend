import { useCallback, useEffect, useState } from 'react'
import { getPayments } from '../payments-api'
import type { PaymentListQuery, PaymentsData } from '../types'

type PaymentsState =
  | { key: string; status: 'success'; data: PaymentsData }
  | { key: string; status: 'error'; message: string }

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'Payments could not be loaded. Please try again.'
}

export function usePayments(query: PaymentListQuery) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<PaymentsState | null>(null)
  const key = JSON.stringify([query, retryCount])
  const {
    invoiceId,
    studentId,
    currency,
    method,
    dateFrom,
    dateTo,
    page,
    perPage,
  } = query

  useEffect(() => {
    const controller = new AbortController()
    void getPayments(
      {
        invoiceId,
        studentId,
        currency,
        method,
        dateFrom,
        dateTo,
        page,
        perPage,
      },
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
            message: getErrorMessage(error),
          })
        }
      },
    )

    return () => controller.abort()
  }, [
    key,
    invoiceId,
    studentId,
    currency,
    method,
    dateFrom,
    dateTo,
    page,
    perPage,
  ])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])
  const currentState = state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.data : null,
    error: currentState?.status === 'error' ? currentState.message : null,
    isLoading: currentState === null,
    retry,
  }
}
