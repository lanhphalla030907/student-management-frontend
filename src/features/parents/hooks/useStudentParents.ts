import { useCallback, useEffect, useState } from 'react'
import { getStudentParents } from '../parents-api'
import {
  buildStudentParentsKey,
  classifyParentRelationshipError,
  deriveStudentParentsView,
  getParentApiError,
  getParentsLoadErrorMessage,
} from '../parent-utils'
import type { ParentRecord, ParentRequestState } from '../types'

function getErrorMessage(error: unknown): string {
  return getParentsLoadErrorMessage(
    error,
    'The linked parent records could not be loaded. Please try again.',
  )
}

export function useStudentParents({
  studentId,
  enabled = true,
}: {
  studentId: number
  enabled?: boolean
}) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<ParentRequestState<ParentRecord[]> | null>(
    null,
  )
  const key = buildStudentParentsKey(studentId, retryCount)

  useEffect(() => {
    if (!enabled || !studentId) {
      return
    }

    const controller = new AbortController()

    void getStudentParents(studentId, controller.signal).then(
      (parents) => {
        if (!controller.signal.aborted) {
          setState({ key, status: 'success', data: parents })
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
  }, [enabled, key, studentId])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])

  const view = deriveStudentParentsView(state, key, enabled && Boolean(studentId))

  return {
    parents: view.parents,
    errorKind: view.errorKind,
    errorMessage: view.errorMessage,
    isLoading: view.isLoading,
    retry,
  }
}
