import { apiRequest } from '../../lib/api-client'
import type {
  ClassGroup,
  ClassGroupInput,
  ClassGroupListQuery,
  ClassGroupListResponse,
} from './types'

export function getClassGroup(
  id: number,
  signal?: AbortSignal,
): Promise<ClassGroup> {
  return apiRequest<ClassGroup>(`class-groups/${id}`, { signal })
}

export function createClassGroup(
  input: ClassGroupInput,
): Promise<ClassGroup> {
  return apiRequest<ClassGroup>('class-groups', {
    method: 'POST',
    body: input,
  })
}

export function updateClassGroup(
  id: number,
  input: ClassGroupInput,
): Promise<ClassGroup> {
  return apiRequest<ClassGroup>(`class-groups/${id}`, {
    method: 'PUT',
    body: input,
  })
}

export function deleteClassGroup(id: number): Promise<null> {
  return apiRequest<null>(`class-groups/${id}`, {
    method: 'DELETE',
  })
}

export function getClassGroups(
  query: ClassGroupListQuery,
  signal?: AbortSignal,
): Promise<ClassGroupListResponse> {
  const params = new URLSearchParams({
    page: String(query.page),
    per_page: String(query.perPage),
  })

  if (query.academicYearId) {
    params.set('academic_year_id', String(query.academicYearId))
  }

  return apiRequest<ClassGroupListResponse>(
    `class-groups?${params.toString()}`,
    { signal },
  )
}
