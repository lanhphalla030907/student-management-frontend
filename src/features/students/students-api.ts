import { apiRequest } from '../../lib/api-client'
import type { Student, StudentListData, StudentListQuery } from './types'

export function getStudents(
  query: StudentListQuery,
  signal?: AbortSignal,
): Promise<StudentListData> {
  const params = new URLSearchParams({
    page: String(query.page),
    per_page: String(query.perPage),
    sort_by: query.sortBy,
    sort_order: query.sortOrder,
  })

  if (query.search) {
    params.set('search', query.search)
  }
  if (query.status) {
    params.set('status', query.status)
  }

  return apiRequest<StudentListData>(`students?${params.toString()}`, {
    signal,
  })
}

export function getStudent(
  studentId: string,
  signal?: AbortSignal,
): Promise<Student> {
  return apiRequest<Student>(`students/${encodeURIComponent(studentId)}`, {
    signal,
  })
}
