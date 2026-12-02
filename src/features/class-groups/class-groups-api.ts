import { apiRequest } from '../../lib/api-client'
import type {
  ClassGroupListQuery,
  ClassGroupListResponse,
} from './types'

export function getClassGroups(
  query: ClassGroupListQuery,
  signal?: AbortSignal,
): Promise<ClassGroupListResponse> {
  const params = new URLSearchParams({
    page: String(query.page),
    per_page: String(query.perPage),
  })

  return apiRequest<ClassGroupListResponse>(
    `class-groups?${params.toString()}`,
    { signal },
  )
}
