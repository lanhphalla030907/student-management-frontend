import { useCallback, useEffect, useState } from 'react'
import { ApiError } from '../../../lib/api-client'
import { getParentChildren } from '../parent-portal-api'
import {
  classifyParentApiStatus,
  deriveParentRequestView,
  type ParentRequestState,
} from '../utils'
import type { ParentChild } from '../types'

const CHILDREN_PER_PAGE = 100

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'The linked children could not be loaded. Please try again.'
}

async function loadAllChildren(signal: AbortSignal): Promise<ParentChild[]> {
  const firstPage = await getParentChildren(1, CHILDREN_PER_PAGE, signal)
  const children = [...firstPage.students]

  for (let page = 2; page <= firstPage.pagination.last_page; page += 1) {
    const response = await getParentChildren(
      page,
      CHILDREN_PER_PAGE,
      signal,
    )
    children.push(...response.students)
  }

  return children
}

export function useParentChildren({ enabled = true }: { enabled?: boolean } = {}) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<ParentRequestState<ParentChild[]> | null>(
    null,
  )
  const key = JSON.stringify(['parent-children', retryCount])

  useEffect(() => {
    if (!enabled) {
      return
    }

    const controller = new AbortController()

    void loadAllChildren(controller.signal).then(
      (children) => {
        if (!controller.signal.aborted) {
          setState({ key, status: 'success', data: children })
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
  }, [enabled, key])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])

  const view = deriveParentRequestView(state, key, enabled)

  return {
    children: view.data,
    errorKind: view.errorKind,
    errorMessage: view.errorMessage,
    isLoading: view.isLoading,
    retry,
  }
}
