import { useCallback, useEffect, useRef, useState } from 'react'

import { ApiError } from '../../../lib/api-client'
import { getParentStudent } from '../parent-portal-api'
import {
  classifyParentApiStatus,
  type ParentApiErrorKind,
} from '../utils'
import type { ParentStudentDetail } from '../types'

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 401) {
    return 'You need to sign in again to view this student.'
  }

  if (error instanceof ApiError && error.status === 403) {
    return 'You do not have permission to view this student.'
  }

  if (error instanceof ApiError && error.status === 404) {
    return 'This student could not be found or is not linked to your account.'
  }

  if (error instanceof Error && error.name === 'AbortError') {
    return 'The request was cancelled.'
  }

  return 'The student details could not be loaded. Please try again.'
}

export function useParentStudent(studentId: number | null) {
  const [student, setStudent] = useState<ParentStudentDetail | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [errorKind, setErrorKind] = useState<ParentApiErrorKind | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const latestRequestIdRef = useRef(0)

  useEffect(() => {
    if (studentId === null) {
      setStudent(null)
      setIsLoading(false)
      setError(null)
      setErrorKind(null)
      return
    }

    const controller = new AbortController()
    const requestId = latestRequestIdRef.current + 1
    latestRequestIdRef.current = requestId

    setIsLoading(true)
    setError(null)
    setErrorKind(null)

    void getParentStudent(studentId, controller.signal)
      .then((data) => {
        if (
          controller.signal.aborted ||
          latestRequestIdRef.current !== requestId
        ) {
          return
        }

        setStudent(data)
      })
      .catch((caughtError: unknown) => {
        if (
          controller.signal.aborted ||
          latestRequestIdRef.current !== requestId ||
          (caughtError instanceof Error && caughtError.name === 'AbortError')
        ) {
          return
        }

        setError(getErrorMessage(caughtError))
        setErrorKind(
          classifyParentApiStatus(
            caughtError instanceof ApiError ? caughtError.status : null,
          ),
        )
      })
      .finally(() => {
        if (
          !controller.signal.aborted &&
          latestRequestIdRef.current === requestId
        ) {
          setIsLoading(false)
        }
      })

    return () => {
      controller.abort()
    }
  }, [studentId, retryCount])

  const retry = useCallback(() => {
    if (studentId !== null) {
      setRetryCount((current) => current + 1)
    }
  }, [studentId])

  return { student, isLoading, error, errorKind, retry }
}
