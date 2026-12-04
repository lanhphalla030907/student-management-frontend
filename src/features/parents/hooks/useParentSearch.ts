import { useCallback, useEffect, useState } from 'react'
import { searchParents } from '../parents-api'
import {
  buildParentSearchKey,
  classifyParentRelationshipError,
  getParentApiError,
  getParentRelationshipErrorMessage,
} from '../parent-utils'
import type {
  ParentRelationshipErrorKind,
  ParentSearchQuery,
  ParentSearchResponse,
} from '../types'

type ParentSearchState =
  | { key: string; status: 'success'; data: ParentSearchResponse }
  | {
      key: string
      status: 'error'
      kind: ParentRelationshipErrorKind
      message: string
    }

function getErrorMessage(error: unknown): string {
  return getParentRelationshipErrorMessage(
    error,
    'Parent accounts could not be searched. Please try again.',
  )
}

export function useParentSearch(query: ParentSearchQuery) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<ParentSearchState | null>(null)
  const key = buildParentSearchKey(query, retryCount)
  const { search, page, perPage } = query

  useEffect(() => {
    const controller = new AbortController()
    const request: ParentSearchQuery = { search, page, perPage }

    void searchParents(request, controller.signal).then(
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
            kind: classifyParentRelationshipError(
              getParentApiError(error)?.status ?? null,
            ),
            message: getErrorMessage(error),
          })
        }
      },
    )

    return () => controller.abort()
  }, [key, page, perPage, search])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])

  const current = state?.key === key ? state : null
  const data = current?.status === 'success' ? current.data : null

  return {
    parents: data?.parents ?? null,
    pagination: data?.pagination ?? null,
    errorKind: current?.status === 'error' ? current.kind : null,
    errorMessage: current?.status === 'error' ? current.message : null,
    isLoading: current === null,
    retry,
  }
}
