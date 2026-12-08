import { useCallback, useState } from 'react'
import { ApiError } from '../../../lib/api-client'
import { updateParentStudent } from '../parent-portal-api'
import {
  classifyParentApiStatus,
  type ParentApiErrorKind,
} from '../utils'
import type { ParentStudentUpdateInput } from '../types'

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'The student profile could not be updated. Please try again.'
}

export function useParentStudentUpdate() {
  const [isUpdating, setIsUpdating] = useState(false)
  const [errorKind, setErrorKind] = useState<ParentApiErrorKind | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const update = useCallback(
    async (studentId: number, input: ParentStudentUpdateInput) => {
      setIsUpdating(true)
      setErrorKind(null)
      setErrorMessage(null)

      const controller = new AbortController()

      try {
        const result = await updateParentStudent(
          studentId,
          input,
          controller.signal,
        )
        return result
      } catch (error: unknown) {
        if (!controller.signal.aborted) {
          setErrorKind(
            classifyParentApiStatus(
              error instanceof ApiError ? error.status : null,
            ),
          )
          setErrorMessage(getErrorMessage(error))
        }

        throw error
      } finally {
        if (!controller.signal.aborted) {
          setIsUpdating(false)
        }
      }
    },
    [],
  )

  const retry = useCallback(() => {}, [])

  return {
    update,
    retry,
    isUpdating,
    errorKind,
    errorMessage,
  }
}
