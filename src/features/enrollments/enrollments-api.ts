import { apiRequest } from '../../lib/api-client'
import type {
  BulkClassEnrollmentConfirmResult,
  BulkClassEnrollmentInput,
  BulkClassEnrollmentPreview,
  CreateEnrollmentInput,
  CourseOfferingEnrollmentListResponse,
  CourseOfferingEnrollmentQuery,
  Enrollment,
  EnrollmentListQuery,
  EnrollmentListResponse,
  UpdateEnrollmentInput,
} from './types'

export function getCourseOfferingEnrollments(
  query: CourseOfferingEnrollmentQuery,
  signal?: AbortSignal,
): Promise<CourseOfferingEnrollmentListResponse> {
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

  return apiRequest<CourseOfferingEnrollmentListResponse>(
    `course-offerings/${query.courseOfferingId}/enrollments?${params.toString()}`,
    { signal },
  )
}

export function getEnrollments(
  query: EnrollmentListQuery,
  signal?: AbortSignal,
): Promise<EnrollmentListResponse> {
  const params = new URLSearchParams({
    page: String(query.page),
    per_page: String(query.perPage),
  })

  if (query.courseOfferingId !== null) {
    params.set('course_offering_id', String(query.courseOfferingId))
  }
  if (query.status) {
    params.set('status', query.status)
  }

  return apiRequest<EnrollmentListResponse>(
    `enrollments?${params.toString()}`,
    { signal },
  )
}

export function createEnrollment(
  input: CreateEnrollmentInput,
): Promise<Enrollment> {
  return apiRequest<Enrollment>('enrollments', {
    method: 'POST',
    body: input,
  })
}

export function updateEnrollment(
  id: number,
  input: UpdateEnrollmentInput,
): Promise<Enrollment> {
  return apiRequest<Enrollment>(`enrollments/${id}`, {
    method: 'PUT',
    body: input,
  })
}

export function cancelEnrollment(id: number): Promise<Enrollment> {
  return apiRequest<Enrollment>(`enrollments/${id}/cancel`, {
    method: 'PATCH',
  })
}

export function deleteEnrollment(id: number): Promise<null> {
  return apiRequest<null>(`enrollments/${id}`, {
    method: 'DELETE',
  })
}

export function previewBulkClassEnrollment(
  input: BulkClassEnrollmentInput,
): Promise<BulkClassEnrollmentPreview> {
  return apiRequest<BulkClassEnrollmentPreview>(
    'enrollments/bulk-class/preview',
    {
      method: 'POST',
      body: input,
    },
  )
}

export function confirmBulkClassEnrollment(
  input: BulkClassEnrollmentInput,
): Promise<BulkClassEnrollmentConfirmResult> {
  return apiRequest<BulkClassEnrollmentConfirmResult>(
    'enrollments/bulk-class/confirm',
    {
      method: 'POST',
      body: input,
    },
  )
}
