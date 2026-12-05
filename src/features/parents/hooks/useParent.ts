import { useCallback, useEffect, useState } from 'react'
import { getParent } from '../parents-api'
import {
  buildParentDetailsKey,
  getParentAccountErrorMessage,
  parseParentId,
} from '../parent-management-utils'
import {
  classifyParentRelationshipError,
  getParentApiError,
} from '../parent-utils'
import type {
  ParentRecord,
  ParentRelationshipErrorKind,
} from '../types'

type ParentDetailsState =
  | { key: string; status: 'success'; data: ParentRecord }
  | {
      key: string
      status: 'error'
      kind: ParentRelationshipErrorKind
      message: string
    }

export function useParent(parentId: string | undefined) {
  const parentUserId = parseParentId(parentId)
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<ParentDetailsState | null>(null)
  const key = parentUserId
    ? buildParentDetailsKey(parentUserId, retryCount)
    : 'parent-details:none'

  useEffect(() => {
    if (parentUserId === null) {
      return
    }

    const controller = new AbortController()

    void getParent(parentUserId, controller.signal).then(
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
            message: getParentAccountErrorMessage(
              error,
              'The parent account details could not be loaded. Please try again.',
            ),
          })
        }
      },
    )

    return () => controller.abort()
  }, [key, parentUserId])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])

  const currentState = state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.data : null,
    errorKind: currentState?.status === 'error' ? currentState.kind : null,
    errorMessage:
      currentState?.status === 'error' ? currentState.message : null,
    isLoading: parentUserId !== null && currentState === null,
    retry,
  }
}
