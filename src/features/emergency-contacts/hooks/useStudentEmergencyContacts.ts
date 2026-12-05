import { useCallback, useEffect, useState } from 'react'
import { getStudentEmergencyContacts } from '../emergency-contacts-api'
import {
  buildEmergencyContactsKey,
  classifyEmergencyContactError,
  deriveEmergencyContactsView,
  getEmergencyContactApiError,
  getEmergencyContactsLoadErrorMessage,
} from '../emergency-contact-utils'
import type { EmergencyContactRequestState } from '../types'

function getErrorMessage(error: unknown): string {
  return getEmergencyContactsLoadErrorMessage(
    error,
    'The emergency contacts could not be loaded. Please try again.',
  )
}

export function useStudentEmergencyContacts({
  studentId,
  enabled = true,
}: {
  studentId: number
  enabled?: boolean
}) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<EmergencyContactRequestState | null>(null)
  const key = buildEmergencyContactsKey(studentId, retryCount)

  useEffect(() => {
    if (!enabled || !studentId) {
      return
    }

    const controller = new AbortController()

    void getStudentEmergencyContacts(studentId, controller.signal).then(
      (contacts) => {
        if (!controller.signal.aborted) {
          setState({ key, status: 'success', data: contacts })
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            key,
            status: 'error',
            kind: classifyEmergencyContactError(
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

  const view = deriveEmergencyContactsView(
    state,
    key,
    enabled && Boolean(studentId),
  )

  return {
    contacts: view.contacts,
    errorKind: view.errorKind,
    errorMessage: view.errorMessage,
    isLoading: view.isLoading,
    retry,
  }
}
