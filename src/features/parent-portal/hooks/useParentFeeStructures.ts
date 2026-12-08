import { useCallback, useEffect, useState } from 'react'
import { ApiError } from '../../../lib/api-client'
import { getParentFeeStructures } from '../parent-portal-api'
import {
  buildParentFeeStructuresKey,
  classifyParentApiStatus,
  deriveParentRequestView,
  type ParentRequestState,
} from '../utils'
import type { ParentFeeStructurePage, ParentFeeStructureQuery } from '../types'

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'The fee structures could not be loaded. Please try again.'
}

export function useParentFeeStructures({
  selectedChildId,
  page = 1,
  perPage = 20,
  enabled = true,
}: {
  selectedChildId: number | null
  page?: number
  perPage?: number
  enabled?: boolean
}) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<
    ParentRequestState<ParentFeeStructurePage> | null
  >(null)

  const hasContext =
    enabled && selectedChildId !== null && selectedChildId !== 0

  const key = buildParentFeeStructuresKey(
    selectedChildId,
    page,
    perPage,
    retryCount,
  )

  const query: ParentFeeStructureQuery = {
    childId: selectedChildId ?? 0,
    page,
    perPage,
  }

  useEffect(() => {
    if (!hasContext || selectedChildId === null || selectedChildId === 0) {
      return
    }

    const controller = new AbortController()

    void getParentFeeStructures(query, controller.signal).then(
      (feeStructures) => {
        if (!controller.signal.aborted) {
          setState({
            key,
            status: 'success',
            data: feeStructures,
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
  }, [key, hasContext, selectedChildId, page, perPage])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])

  const view = deriveParentRequestView(state, key, hasContext)

  return {
    studentId: selectedChildId,
    feeStructures: view.data?.fee_structures ?? null,
    pagination: view.data?.pagination ?? null,
    errorKind: view.errorKind,
    errorMessage: view.errorMessage,
    isLoading: view.isLoading,
    retry,
  }
}
