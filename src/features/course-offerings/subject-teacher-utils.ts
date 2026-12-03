import { isApiStatusError } from '../auth/auth-errors'
import type { CourseOfferingTeacher } from './types'

export function getCourseOfferingTeacherName(
  teacher: CourseOfferingTeacher,
): string {
  const fullName = [teacher.first_name, teacher.last_name]
    .filter(Boolean)
    .join(' ')

  return fullName || `Teacher #${teacher.id}`
}

export function getSubjectTeacherMutationError(
  error: unknown,
  fallback: string,
): string {
  if (isApiStatusError(error, 403)) {
    return 'You do not have permission to manage subject teacher assignments. Administrator access is required.'
  }

  if (isApiStatusError(error, 404)) {
    return 'This course offering could not be found. It may have been deleted.'
  }

  if (error instanceof Error) {
    return error.message
  }

  return fallback
}
