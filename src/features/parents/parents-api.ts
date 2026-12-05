import { apiRequest } from '../../lib/api-client'
import {
  buildParentCollectionPath,
  buildParentPath,
} from './parent-management-utils'
import {
  buildParentSearchPath,
  buildStudentParentAccountsPath,
  buildStudentParentRelationshipPath,
  buildStudentParentsPath,
} from './parent-utils'
import type {
  CreateParentAndLinkInput,
  CreateParentInput,
  LinkParentInput,
  ParentRecord,
  ParentSearchQuery,
  ParentSearchResponse,
  UpdateParentInput,
  UpdateParentRelationshipInput,
} from './types'

export function getParent(
  parentUserId: number | string,
  signal?: AbortSignal,
): Promise<ParentRecord> {
  return apiRequest<ParentRecord>(buildParentPath(parentUserId), {
    signal,
  })
}

export function createParent(input: CreateParentInput): Promise<ParentRecord> {
  return apiRequest<ParentRecord>(buildParentCollectionPath(), {
    method: 'POST',
    body: input,
  })
}

export function updateParent(
  parentUserId: number | string,
  input: UpdateParentInput,
): Promise<ParentRecord> {
  return apiRequest<ParentRecord>(buildParentPath(parentUserId), {
    method: 'PATCH',
    body: input,
  })
}

export function deleteParent(parentUserId: number | string): Promise<null> {
  return apiRequest<null>(buildParentPath(parentUserId), {
    method: 'DELETE',
  })
}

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

export function createParentAndLinkToStudent(
  studentId: number,
  input: CreateParentAndLinkInput,
): Promise<ParentRecord> {
  return apiRequest<ParentRecord>(buildStudentParentAccountsPath(studentId), {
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
