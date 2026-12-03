import { apiRequest } from '../../lib/api-client'
import type {
  HomeroomAssignment,
  HomeroomAssignmentInput,
  HomeroomAssignmentListData,
  HomeroomAssignmentListQuery,
} from './types'

export function getHomeroomAssignments(
  query: HomeroomAssignmentListQuery,
  signal?: AbortSignal,
): Promise<HomeroomAssignmentListData> {
  const params = new URLSearchParams({
    page: String(query.page),
    per_page: String(query.perPage),
  })

  if (query.academicYearId !== null) {
    params.set('academic_year_id', String(query.academicYearId))
  }
  if (query.classGroupId !== null) {
    params.set('class_group_id', String(query.classGroupId))
  }
  if (query.teacherId !== null) {
    params.set('teacher_id', String(query.teacherId))
  }

  return apiRequest<HomeroomAssignmentListData>(
    `homeroom-assignments?${params.toString()}`,
    { signal },
  )
}

export function getHomeroomAssignment(
  id: number,
  signal?: AbortSignal,
): Promise<HomeroomAssignment> {
  return apiRequest<HomeroomAssignment>(`homeroom-assignments/${id}`, {
    signal,
  })
}

export function createHomeroomAssignment(
  input: HomeroomAssignmentInput,
): Promise<HomeroomAssignment> {
  return apiRequest<HomeroomAssignment>('homeroom-assignments', {
    method: 'POST',
    body: input,
  })
}

export function updateHomeroomAssignment(
  id: number,
  input: Partial<HomeroomAssignmentInput>,
): Promise<HomeroomAssignment> {
  return apiRequest<HomeroomAssignment>(`homeroom-assignments/${id}`, {
    method: 'PATCH',
    body: input,
  })
}

export function deleteHomeroomAssignment(id: number): Promise<null> {
  return apiRequest<null>(`homeroom-assignments/${id}`, {
    method: 'DELETE',
  })
}
