import { useCallback, useEffect, useState } from 'react'
import { getParentGuardians } from '../parent-portal-api'
import {
  buildParentGuardiansKey,
  classifyParentApiStatus,
  deriveParentRequestView,
} from '../utils'
import { getEmergencyContactApiError } from '../../emergency-contacts/emergency-contact-utils'
import type {
  ParentGuardian,
  ParentGuardianRequestState,
} from '../types'

function getErrorMessage(error: unknown): string {
  const apiError = getEmergencyContactApiError(error)

  if (apiError) {
    switch (apiError.status) {
      case 401:
        return 'Your session has expired. Please sign in again.'
      case 403:
        return 'You do not have permission to view guardians for this student.'
      case 404:
        return 'The requested student could not be found. Refresh and try again.'
      default:
        return apiError.message || 'The guardians could not be loaded. Please try again.'
    }
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return 'The guardians could not be loaded. Please try again.'
}

export function useParentGuardians({
  studentId,
  enabled = true,
}: {
  studentId: number
  enabled?: boolean
}) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<ParentGuardianRequestState | null>(null)
  const key = buildParentGuardiansKey(studentId, retryCount)

  useEffect(() => {
    if (!enabled || !studentId) {
      return
    }

    const controller = new AbortController()

    void getParentGuardians(studentId, controller.signal).then(
      (guardians) => {
        if (!controller.signal.aborted) {
          setState({ key, status: 'success', data: guardians })
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            key,
            status: 'error',
            kind: classifyParentApiStatus(
              getEmergencyContactApiError(error)?.status ?? null,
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

  const view = deriveParentRequestView(
    state,
    key,
    enabled && Boolean(studentId),
  )

  return {
    guardians: view.data,
    errorKind: view.errorKind,
    errorMessage: view.errorMessage,
    isLoading: view.isLoading,
    retry,
  }
}
