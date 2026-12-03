import { apiRequest } from '../../lib/api-client'
import type {
  Course,
  CourseInput,
  CourseListData,
  CourseListQuery,
} from './types'

export function getCourse(
  id: number,
  signal?: AbortSignal,
): Promise<Course> {
  return apiRequest<Course>(`course/${id}`, { signal })
}

export function createCourse(input: CourseInput): Promise<Course> {
  return apiRequest<Course>('course', {
    method: 'POST',
    body: input,
  })
}

export function updateCourse(
  id: number,
  input: CourseInput,
): Promise<Course> {
  return apiRequest<Course>(`course/${id}`, {
    method: 'PUT',
    body: input,
  })
}

export function deleteCourse(id: number): Promise<null> {
  return apiRequest<null>(`course/${id}`, {
    method: 'DELETE',
  })
}

export function getCourses(
  query: CourseListQuery,
  signal?: AbortSignal,
): Promise<CourseListData> {
  const params = new URLSearchParams({
    page: String(query.page),
    per_page: String(query.perPage),
  })

  if (query.search) {
    params.set('search', query.search)
  }
  if (query.status) {
    params.set('status', query.status)
  }

  return apiRequest<CourseListData>(`course?${params.toString()}`, { signal })
}
