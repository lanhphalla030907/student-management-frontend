import { useCallback, useEffect, useState } from 'react'
import { getStudent } from '../students-api'
import type { StudentDetail } from '../types'

type StudentState =
  | { key: string; status: 'success'; data: StudentDetail }
  | { key: string; status: 'error'; message: string }

export function useStudent(studentId: string) {
  const [retryCount, setRetryCount] = useState(0)
  const [state, setState] = useState<StudentState | null>(null)
  const key = JSON.stringify([studentId, retryCount])

  useEffect(() => {
    if (!studentId) {
      return
    }

    const controller = new AbortController()
    void getStudent(studentId, controller.signal).then(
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
            message:
              error instanceof Error
                ? error.message
                : 'The student details could not be loaded. Please try again.',
          })
        }
      },
    )

    return () => controller.abort()
  }, [key, studentId])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])
  const currentState = state?.key === key ? state : null

  return {
    data: currentState?.status === 'success' ? currentState.data : null,
    error: currentState?.status === 'error' ? currentState.message : null,
    isLoading: Boolean(studentId) && currentState === null,
    retry,
  }
}
