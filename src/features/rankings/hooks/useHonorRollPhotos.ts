import { useCallback, useEffect, useState } from 'react'

import { getStudent } from '../../students/students-api'

export interface HonorRollStudentDetail {
  photoUrl: string | null
  khmerName: string | null
}

type DetailState =
  | { key: string; status: 'success'; details: Map<number, HonorRollStudentDetail> }
  | { key: string; status: 'error'; message: string }

/**
 * Fetches student photos and Khmer names for the given student IDs.
 *
 * The ranking API does not expose `photo_url` or `khmer_name`, so both are
 * resolved through the existing student detail endpoint in a single request
 * per student. Failures are tolerated per-student: a missing or failed lookup
 * yields no photo and no Khmer name, and the UI falls back to an initials
 * avatar and the English name.
 */
export function useHonorRollStudentDetails(studentIds: number[]) {
  const [state, setState] = useState<DetailState | null>(null)
  const key = JSON.stringify(studentIds)

  useEffect(() => {
    if (studentIds.length === 0) {
      return
    }

    const controller = new AbortController()
    const details = new Map<number, HonorRollStudentDetail>()

    void Promise.all(
      studentIds.map(async (studentId) => {
        try {
          const student = await getStudent(
            String(studentId),
            controller.signal,
          )
          details.set(studentId, {
            photoUrl: student.photo_url ?? null,
            khmerName: student.khmer_name ?? null,
          })
        } catch {
          details.set(studentId, { photoUrl: null, khmerName: null })
        }
      }),
    ).then(() => {
      if (!controller.signal.aborted) {
        setState({ key, status: 'success', details })
      }
    })

    return () => controller.abort()
  }, [key, studentIds])

  const retry = useCallback(() => {
    setState(null)
  }, [])

  const currentState = state?.key === key ? state : null

  return {
    details:
      currentState?.status === 'success' ? currentState.details : new Map(),
    isLoading: studentIds.length > 0 && currentState === null,
    retry,
  }
}