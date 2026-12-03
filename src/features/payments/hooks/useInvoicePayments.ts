import { useCallback, useEffect, useState } from 'react'
import { getInvoicePayments } from '../payments-api'
import type { InvoicePaymentsData } from '../types'

type InvoicePaymentsState =
  | { key: string; status: 'success'; data: InvoicePaymentsData }
  | { key: string; status: 'error'; message: string }

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'Payment history could not be loaded. Please try again.'
}

export function useInvoicePayments(
  invoiceId: number | null,
  page = 1,
  perPage = 10,
) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<InvoicePaymentsState | null>(null)
  const key = JSON.stringify([invoiceId, page, perPage, retryCount])

  useEffect(() => {
    if (invoiceId === null) {
      return
    }

    const controller = new AbortController()
    void getInvoicePayments(invoiceId, page, perPage, controller.signal).then(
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
  }, [invoiceId, key, page, perPage])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])
  const currentState = state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.data : null,
    error: currentState?.status === 'error' ? currentState.message : null,
    isLoading: invoiceId !== null && currentState === null,
    retry,
  }
}
