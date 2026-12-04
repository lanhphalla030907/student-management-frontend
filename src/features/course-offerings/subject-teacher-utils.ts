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

export function getCourseOfferingTeacherInitials(
  teacher: CourseOfferingTeacher,
): string {
  const initials = [teacher.first_name, teacher.last_name]
    .filter((part): part is string => Boolean(part && part.trim()))
    .map((part) => part.trim()[0]?.toUpperCase() ?? '')
    .join('')

  return initials || 'T'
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
