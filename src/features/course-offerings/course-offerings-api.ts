import { apiRequest } from '../../lib/api-client'
import type {
  AssignCourseOfferingTeacherInput,
  CourseOffering,
  CourseOfferingInput,
  CourseOfferingsListQuery,
  CourseOfferingsResponse,
} from './types'

export function getCourseOfferings(
  query: CourseOfferingsListQuery,
  signal?: AbortSignal,
): Promise<CourseOfferingsResponse> {
  const params = new URLSearchParams({
    page: String(query.page),
    per_page: String(query.perPage),
  })

  if (query.academicYearId) {
    params.set('academic_year_id', String(query.academicYearId))
  }

  return apiRequest<CourseOfferingsResponse>(
    `course-offerings?${params.toString()}`,
    { signal },
  )
}

export function getCourseOffering(
  id: number,
  signal?: AbortSignal,
): Promise<CourseOffering> {
  return apiRequest<CourseOffering>(`course-offerings/${id}`, { signal })
}

export function createCourseOffering(
  input: CourseOfferingInput,
): Promise<CourseOffering> {
  return apiRequest<CourseOffering>('course-offerings', {
    method: 'POST',
    body: input,
  })
}

export function updateCourseOffering(
  id: number,
  input: CourseOfferingInput,
): Promise<CourseOffering> {
  return apiRequest<CourseOffering>(`course-offerings/${id}`, {
    method: 'PUT',
    body: input,
  })
}

export function assignCourseOfferingTeacher(
  id: number,
  input: AssignCourseOfferingTeacherInput,
): Promise<CourseOffering> {
  return apiRequest<CourseOffering>(`course-offerings/${id}/teacher`, {
    method: 'PUT',
    body: input,
  })
}

export function removeCourseOfferingTeacher(
  id: number,
): Promise<CourseOffering> {
  return apiRequest<CourseOffering>(`course-offerings/${id}/teacher`, {
    method: 'DELETE',
  })
}

export function deleteCourseOffering(id: number): Promise<null> {
  return apiRequest<null>(`course-offerings/${id}`, {
    method: 'DELETE',
  })
}
