import { apiRequest } from '../../lib/api-client'
import {
  buildParentSearchPath,
  buildStudentParentRelationshipPath,
  buildStudentParentsPath,
} from './parent-utils'
import type {
  LinkParentInput,
  ParentRecord,
  ParentSearchQuery,
  ParentSearchResponse,
  UpdateParentRelationshipInput,
} from './types'

export function getStudentParents(
  studentId: number,
  signal?: AbortSignal,
): Promise<ParentRecord[]> {
  return apiRequest<ParentRecord[]>(buildStudentParentsPath(studentId), {
    signal,
  })
}

export function searchParents(
  query: ParentSearchQuery,
  signal?: AbortSignal,
): Promise<ParentSearchResponse> {
  return apiRequest<ParentSearchResponse>(buildParentSearchPath(query), {
    signal,
  })
}

export function linkParentToStudent(
  studentId: number,
  input: LinkParentInput,
): Promise<ParentRecord> {
  return apiRequest<ParentRecord>(buildStudentParentsPath(studentId), {
    method: 'POST',
    body: input,
  })
}

export function updateParentRelationship(
  studentId: number,
  parentProfileId: number,
  input: UpdateParentRelationshipInput,
): Promise<ParentRecord> {
  return apiRequest<ParentRecord>(
    buildStudentParentRelationshipPath(studentId, parentProfileId),
    {
      method: 'PATCH',
      body: input,
    },
  )
}

export function unlinkParentFromStudent(
  studentId: number,
  parentProfileId: number,
): Promise<null> {
  return apiRequest<null>(
    buildStudentParentRelationshipPath(studentId, parentProfileId),
    {
      method: 'DELETE',
    },
  )
}
