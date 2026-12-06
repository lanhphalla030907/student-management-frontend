import { apiRequest } from '../../lib/api-client'
import { buildStudentAcademicProfilePath } from './academic-profile-utils'
import type {
  StudentAcademicProfileData,
  UpdateStudentAcademicProfileInput,
} from './types'

/**
 * The shared API client unwraps the backend `{ success, message, data }`
 * envelope, so these functions resolve directly to the academic profile.
 */
export function getStudentAcademicProfile(
  studentId: number | string,
  signal?: AbortSignal,
): Promise<StudentAcademicProfileData> {
  return apiRequest<StudentAcademicProfileData>(
    buildStudentAcademicProfilePath(studentId),
    { signal },
  )
}

export function updateStudentAcademicProfile(
  studentId: number | string,
  input: UpdateStudentAcademicProfileInput,
): Promise<StudentAcademicProfileData> {
  return apiRequest<StudentAcademicProfileData>(
    buildStudentAcademicProfilePath(studentId),
    {
      method: 'PUT',
      body: input,
    },
  )
}
