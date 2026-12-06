import { useCallback, useState } from 'react'
import { updateStudentAcademicProfile } from '../academic-profiles-api'
import type {
  StudentAcademicProfileData,
  UpdateStudentAcademicProfileInput,
} from '../types'

type UpdateAcademicProfileState =
  | { status: 'idle' }
  | { status: 'pending' }
  | { status: 'success' }
  | { status: 'error'; error: unknown }

export function useUpdateStudentAcademicProfile(
  studentId: number | string,
): {
  mutate: (
    input: UpdateStudentAcademicProfileInput,
  ) => Promise<StudentAcademicProfileData>
  isPending: boolean
  error: unknown
  reset: () => void
} {
  const [state, setState] = useState<UpdateAcademicProfileState>({
    status: 'idle',
  })

  const mutate = useCallback(
    async (
      input: UpdateStudentAcademicProfileInput,
    ): Promise<StudentAcademicProfileData> => {
      setState({ status: 'pending' })

      try {
        const data = await updateStudentAcademicProfile(studentId, input)
        setState({ status: 'success' })
        return data
      } catch (error) {
        setState({ status: 'error', error })
        throw error
      }
    },
    [studentId],
  )

  const reset = useCallback(() => {
    setState({ status: 'idle' })
  }, [])

  return {
    mutate,
    isPending: state.status === 'pending',
    error: state.status === 'error' ? state.error : null,
    reset,
  }
}
