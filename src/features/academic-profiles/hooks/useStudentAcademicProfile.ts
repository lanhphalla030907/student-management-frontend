 import { useCallback, useEffect, useState } from 'react'
import { getStudentAcademicProfile } from '../academic-profiles-api'
import {
  buildStudentAcademicProfileKey,
  classifyAcademicProfileError,
  deriveAcademicProfileView,
  getAcademicProfileApiError,
  getAcademicProfileErrorMessage,
} from '../academic-profile-utils'
import type {
  StudentAcademicProfileData,
  AcademicProfileState,
  AcademicProfileErrorKind,
} from '../types'

function getErrorMessage(error: unknown): string {
  return getAcademicProfileErrorMessage(
    error,
    'The student academic profile could not be loaded.',
  )
}

export function useStudentAcademicProfile({
  studentId,
  enabled = true,
}: {
  studentId: number | string
  enabled?: boolean
}): {
  data: StudentAcademicProfileData | null
  errorKind: AcademicProfileErrorKind | null
  errorMessage: string | null
  isLoading: boolean
  retry: () => void
} {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<AcademicProfileState | null>(null)
  const key = buildStudentAcademicProfileKey(studentId as number, retryCount)

  useEffect(() => {
    if (!enabled || !studentId) {
      return
    }

    const controller = new AbortController()

    void getStudentAcademicProfile(studentId, controller.signal).then(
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
            kind: classifyAcademicProfileError(
              getAcademicProfileApiError(error)?.status ?? null,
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

  const view = deriveAcademicProfileView(state, key, enabled && Boolean(studentId))

  return {
    ...view,
    retry,
  }
}
