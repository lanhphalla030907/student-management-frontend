import { useCallback, useEffect, useState } from 'react'
import { ApiError } from '../../../lib/api-client'
import { getParentInvoice } from '../parent-portal-api'
import {
  buildParentInvoiceKey,
  classifyParentApiStatus,
  deriveParentRequestView,
  type ParentRequestState,
} from '../utils'
import type { ParentInvoice, ParentInvoiceDetailQuery } from '../types'

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'The invoice could not be loaded. Please try again.'
}

export function useParentInvoice({
  selectedChildId,
  invoiceId,
  enabled = true,
}: {
  selectedChildId: number | null
  invoiceId: number | null
  enabled?: boolean
}) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<
    ParentRequestState<ParentInvoice> | null
  >(null)

  const hasContext =
    enabled &&
    selectedChildId !== null &&
    selectedChildId !== 0 &&
    invoiceId !== null &&
    invoiceId !== 0

  const key = buildParentInvoiceKey(selectedChildId, invoiceId, retryCount)

  const query: ParentInvoiceDetailQuery = {
    childId: selectedChildId ?? 0,
    invoiceId: invoiceId ?? 0,
  }

  useEffect(() => {
    if (!hasContext || selectedChildId === null || invoiceId === null) {
      return
    }

    const controller = new AbortController()

    void getParentInvoice(query, controller.signal).then(
      (invoice) => {
        if (!controller.signal.aborted) {
          setState({
            key,
            status: 'success',
            data: invoice,
          })
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            key,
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
  }, [key, hasContext, selectedChildId, invoiceId])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])

  const view = deriveParentRequestView(state, key, hasContext)

  return {
    studentId: selectedChildId,
    invoice: view.data ?? null,
    errorKind: view.errorKind,
    errorMessage: view.errorMessage,
    isLoading: view.isLoading,
    retry,
  }
}
