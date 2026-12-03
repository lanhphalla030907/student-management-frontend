import { apiRequest } from '../../lib/api-client'
import type { FinalGrade, GradesListResponse } from './types'

export function getStudentGrades(
  studentId: number,
  query: { page: number; perPage: number },
  signal?: AbortSignal,
): Promise<GradesListResponse> {
  const params = new URLSearchParams({
    page: String(query.page),
    per_page: String(query.perPage),
  })

  return apiRequest<GradesListResponse>(
    `students/${studentId}/grades?${params.toString()}`,
    { signal },
  )
}

export function getCourseOfferingGrades(
  courseOfferingId: number,
  query: { page: number; perPage: number },
  signal?: AbortSignal,
): Promise<GradesListResponse> {
  const params = new URLSearchParams({
    page: String(query.page),
    per_page: String(query.perPage),
  })

  return apiRequest<GradesListResponse>(
    `course-offerings/${courseOfferingId}/grades?${params.toString()}`,
    { signal },
  )
}

export function getStudentCourseOfferingGrade(
  studentId: number,
  courseOfferingId: number,
  signal?: AbortSignal,
): Promise<FinalGrade> {
  return apiRequest<FinalGrade>(
    `students/${studentId}/course-offerings/${courseOfferingId}/grades`,
    { signal },
  )
}
