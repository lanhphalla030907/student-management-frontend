import { apiRequest } from '../../lib/api-client'
import type { CourseListData, CourseListQuery } from './types'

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
