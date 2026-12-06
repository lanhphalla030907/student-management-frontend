import { apiRequest } from '../../lib/api-client'
import type {
  BulkClassGroupStudentAssignmentInput,
  BulkClassGroupStudentAssignmentResult,
  ClassGroupStudentAssignment,
  ClassGroupStudentAssignmentListResponse,
  ClassGroupStudentAssignmentQuery,
  CreateClassGroupStudentAssignmentInput,
  UpdateClassGroupStudentAssignmentInput,
} from './types'

export function getClassGroupStudentAssignments(
  query: ClassGroupStudentAssignmentQuery,
  signal?: AbortSignal,
): Promise<ClassGroupStudentAssignmentListResponse> {
  const params = new URLSearchParams({
    page: String(query.page),
    per_page: String(query.perPage),
  })

  if (query.academicYearId != null) {
    params.set('academic_year_id', String(query.academicYearId))
  }
  if (query.classGroupId != null) {
    params.set('class_group_id', String(query.classGroupId))
  }
  if (query.studentId != null) {
    params.set('student_id', String(query.studentId))
  }
  if (query.search) {
    params.set('search', query.search)
  }

  return apiRequest<ClassGroupStudentAssignmentListResponse>(
    `class-group-student-assignments?${params.toString()}`,
    { signal },
  )
}

export function createClassGroupStudentAssignment(
  input: CreateClassGroupStudentAssignmentInput,
): Promise<ClassGroupStudentAssignment> {
  return apiRequest<ClassGroupStudentAssignment>('class-group-student-assignments', {
    method: 'POST',
    body: input,
  })
}

export function bulkAssignClassGroupStudents(
  input: BulkClassGroupStudentAssignmentInput,
): Promise<BulkClassGroupStudentAssignmentResult> {
  return apiRequest<BulkClassGroupStudentAssignmentResult>(
    'class-group-student-assignments/bulk',
    {
      method: 'POST',
      body: input,
    },
  )
}

export function updateClassGroupStudentAssignment(
  id: number,
  input: UpdateClassGroupStudentAssignmentInput,
): Promise<ClassGroupStudentAssignment> {
  return apiRequest<ClassGroupStudentAssignment>(
    `class-group-student-assignments/${id}`,
    {
      method: 'PUT',
      body: input,
    },
  )
}

export function deleteClassGroupStudentAssignment(id: number): Promise<null> {
  return apiRequest<null>(`class-group-student-assignments/${id}`, {
    method: 'DELETE',
  })
}