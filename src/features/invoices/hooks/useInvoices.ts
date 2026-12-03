import { useCallback, useEffect, useState } from 'react'
import { getInvoices } from '../invoices-api'
import type { InvoiceListQuery, InvoicesData } from '../types'

type InvoicesState =
  | { key: string; status: 'success'; data: InvoicesData }
  | { key: string; status: 'error'; message: string }

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'Invoices could not be loaded. Please try again.'
}

export function useInvoices(query: InvoiceListQuery) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<InvoicesState | null>(null)
  const key = JSON.stringify([query, retryCount])
  const {
    studentId,
    feeStructureId,
    classGroupId,
    academicYear,
    term,
    currency,
    status,
    page,
    perPage,
  } = query

  useEffect(() => {
    const controller = new AbortController()
    void getInvoices(
      {
        studentId,
        feeStructureId,
        classGroupId,
        academicYear,
        term,
        currency,
        status,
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
    studentId,
    feeStructureId,
    classGroupId,
    academicYear,
    term,
    currency,
    status,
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
