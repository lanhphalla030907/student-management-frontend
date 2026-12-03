import { apiRequest } from '../../lib/api-client'
import type {
  CreateTeacherInput,
  Teacher,
  TeacherListData,
  TeacherListQuery,
  UpdateTeacherInput,
} from './types'

export function createTeacher(input: CreateTeacherInput): Promise<Teacher> {
  return apiRequest<Teacher>('teachers', {
    method: 'POST',
    body: input,
  })
}

export function updateTeacher(
  id: number,
  input: UpdateTeacherInput,
): Promise<Teacher> {
  return apiRequest<Teacher>(`teachers/${id}`, {
    method: 'PUT',
    body: input,
  })
}

export function deleteTeacher(id: number): Promise<null> {
  return apiRequest<null>(`teachers/${id}`, {
    method: 'DELETE',
  })
}

export function getTeachers(
  query: TeacherListQuery,
  signal?: AbortSignal,
): Promise<TeacherListData> {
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

  return apiRequest<TeacherListData>(`teachers?${params.toString()}`, {
    signal,
  })
}
