import { apiRequest } from '../../lib/api-client'
import type {
  StudentAcademicProfileResponse,
  UpdateStudentAcademicProfileInput,
} from './types'

export function getStudentAcademicProfile(
  studentId: number | string,
  signal?: AbortSignal,
): Promise<StudentAcademicProfileResponse> {
  return apiRequest<StudentAcademicProfileResponse>(
    `students/${encodeURIComponent(String(studentId))}/academic-profile`,
    { signal },
  )
}

export function updateStudentAcademicProfile(
  studentId: number | string,
  input: UpdateStudentAcademicProfileInput,
): Promise<StudentAcademicProfileResponse> {
  return apiRequest<StudentAcademicProfileResponse>(
    `students/${encodeURIComponent(String(studentId))}/academic-profile`,
    {
      method: 'PUT',
      body: input,
    },
  )
}
