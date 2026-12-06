import type { UserRole } from '../auth/types'
import type {
  AcademicProfileErrorKind,
  AcademicProfileRequestState,
  AcademicProfileView,
  StudentAcademicProfileCurrentAcademicYear,
  StudentAcademicProfileCurrentClass,
  StudentAcademicProfileCurrentEnrollment,
  StudentAcademicProfileData,
  StudentType,
  UpdateStudentAcademicProfileFormValues,
  UpdateStudentAcademicProfileInput,
} from './types'

export const STUDENT_TYPE_OPTIONS: ReadonlyArray<{
  value: StudentType
  label: string
}> = [
  { value: 'new', label: 'New' },
  { value: 'transferred', label: 'Transferred' },
  { value: 'returning', label: 'Returning' },
]

export interface AcademicCurrentClassDisplay {
  key: string
  id: number | null
  label: string
  code: string | null
}

export function isStudentType(
  value: string | null | undefined,
): value is StudentType {
  return STUDENT_TYPE_OPTIONS.some((option) => option.value === value)
}

export function getStudentTypeLabel(
  studentType: StudentType | string | null | undefined,
): string {
  const option = STUDENT_TYPE_OPTIONS.find(
    (candidate) => candidate.value === studentType,
  )

  if (option) {
    return option.label
  }

  if (!studentType) {
    return 'Not provided'
  }

  return studentType.charAt(0).toUpperCase() + studentType.slice(1)
}

export function getAcademicFieldValue(
  value: string | null | undefined,
  fallback = 'Not provided',
): string {
  return value?.trim() ? value.trim() : fallback
}

/**
 * Formats an ISO date (YYYY-MM-DD or a full timestamp) for display.
 * Returns the fallback when the value is missing or cannot be parsed.
 */
export function formatAcademicDate(
  value: string | null | undefined,
  fallback = 'Not provided',
): string {
  if (!value || !value.trim()) {
    return fallback
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim())
  if (!match) {
    return value.trim()
  }

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day))

  if (
    Number.isNaN(date.getTime()) ||
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return value.trim()
  }

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

/**
 * Normalizes a stored date/timestamp into a YYYY-MM-DD value suitable for an
 * <input type="date">. Returns an empty string when the value is missing.
 */
export function toDateInputValue(
  value: string | null | undefined,
): string {
  if (!value || !value.trim()) {
    return ''
  }

  const match = /^(\d{4}-\d{2}-\d{2})/.exec(value.trim())
  return match ? match[1] : ''
}

export function getEnrollmentStatusLabel(
  status: string | null | undefined,
): string {
  if (!status || !status.trim()) {
    return 'Not enrolled'
  }

  const trimmed = status.trim()
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
}

export function getAcademicYearLabel(
  academicYear: StudentAcademicProfileCurrentAcademicYear | null | undefined,
): string {
  return getAcademicFieldValue(academicYear?.name, 'Not available')
}

export function getAcademicYearDateRange(
  academicYear: StudentAcademicProfileCurrentAcademicYear | null | undefined,
): string | null {
  if (!academicYear?.starts_on || !academicYear.ends_on) {
    return null
  }

  return `${formatAcademicDate(academicYear.starts_on)} – ${formatAcademicDate(
    academicYear.ends_on,
  )}`
}

/**
 * Returns every distinct current class for display. Classes are never reduced
 * to a single value, so a student enrolled in more than one class keeps all of
 * them visible.
 */
export function getCurrentClassesForDisplay(
  profile: StudentAcademicProfileData | null | undefined,
): AcademicCurrentClassDisplay[] {
  const seen = new Set<string>()
  const classes: AcademicCurrentClassDisplay[] = []

  for (const currentClass of profile?.current_classes ?? []) {
    const name = currentClass.name?.trim() ?? ''
    const code = currentClass.code?.trim() ?? ''

    if (!name && !code) {
      continue
    }

    const key =
      currentClass.id !== null && currentClass.id !== undefined
        ? `id:${currentClass.id}`
        : `class:${name}|${code}`

    if (seen.has(key)) {
      continue
    }

    seen.add(key)
    classes.push({
      key,
      id: currentClass.id,
      label: name || code,
      code: name ? code || null : null,
    })
  }

  return classes
}

export function getCurrentClassLabel(
  currentClass: StudentAcademicProfileCurrentClass | null | undefined,
): string {
  return (
    currentClass?.name?.trim() ||
    currentClass?.code?.trim() ||
    'Not assigned'
  )
}

export function getCourseOfferingCourseLabel(
  enrollment: StudentAcademicProfileCurrentEnrollment,
): string {
  return getAcademicFieldValue(
    enrollment.course_offering.course?.title,
    'Unknown course',
  )
}

export function getCourseOfferingCourseCode(
  enrollment: StudentAcademicProfileCurrentEnrollment,
): string | null {
  const code = enrollment.course_offering.course?.code?.trim()
  return code ? code : null
}

export function getCourseOfferingClassLabel(
  enrollment: StudentAcademicProfileCurrentEnrollment,
): string {
  return getCurrentClassLabel(enrollment.course_offering.class_group)
}

export function getCourseOfferingClassCode(
  enrollment: StudentAcademicProfileCurrentEnrollment,
): string | null {
  const code = enrollment.course_offering.class_group?.code?.trim()
  return code ? code : null
}

export function getCourseOfferingTermLabel(
  enrollment: StudentAcademicProfileCurrentEnrollment,
): string {
  return getAcademicFieldValue(
    enrollment.course_offering.term?.name,
    'Not provided',
  )
}

export function getAcademicProfileFormValues(
  profile: StudentAcademicProfileData | null | undefined,
): UpdateStudentAcademicProfileFormValues {
  return {
    admission_date: toDateInputValue(profile?.admission_date),
    student_type: isStudentType(profile?.student_type)
      ? profile.student_type
      : '',
    graduation_date: toDateInputValue(profile?.graduation_date),
  }
}

function optionalValue(value: string): string | null {
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

export function buildUpdateAcademicProfileInput(
  values: UpdateStudentAcademicProfileFormValues,
): UpdateStudentAcademicProfileInput {
  return {
    admission_date: optionalValue(values.admission_date),
    student_type: isStudentType(values.student_type)
      ? values.student_type
      : null,
    graduation_date: optionalValue(values.graduation_date),
  }
}

export function hasCurrentEnrollments(
  profile: StudentAcademicProfileData | null | undefined,
): boolean {
  return Boolean(profile?.current_enrollments?.length)
}

export function hasCurrentClasses(
  profile: StudentAcademicProfileData | null | undefined,
): boolean {
  return Boolean(profile?.current_classes?.length)
}

export function buildStudentAcademicProfilePath(
  studentId: number | string,
): string {
  return `students/${encodeURIComponent(String(studentId))}/academic-profile`
}

export function buildStudentAcademicProfileKey(
  studentId: number | string,
  retryCount: number,
): string {
  return JSON.stringify(['student-academic-profile', studentId, retryCount])
}

// ---------- Permissions ----------

/**
 * The backend authorizes academic profile reads through the student view
 * policy. Admins can always view; teachers can view only students the backend
 * allows them to access. Other roles are not assumed to have access.
 */
export function canViewAcademicProfile(role: UserRole | null): boolean {
  return role === 'admin' || role === 'teacher'
}

export function canManageAcademicProfile(role: UserRole | null): boolean {
  return role === 'admin'
}

// ---------- Error handling ----------

interface AcademicProfileApiErrorLike {
  status: number
  message: string
  validationErrors: Record<string, string[]>
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function getAcademicProfileApiError(
  error: unknown,
): AcademicProfileApiErrorLike | null {
  if (!isRecord(error) || typeof error.status !== 'number') {
    return null
  }

  const message = typeof error.message === 'string' ? error.message : ''
  const validationErrors: Record<string, string[]> = {}

  if (isRecord(error.validationErrors)) {
    for (const [field, messages] of Object.entries(error.validationErrors)) {
      if (Array.isArray(messages)) {
        const validMessages = messages.filter(
          (candidate): candidate is string => typeof candidate === 'string',
        )
        if (validMessages.length > 0) {
          validationErrors[field] = validMessages
        }
      }
    }
  }

  return {
    status: error.status,
    message,
    validationErrors,
  }
}

export function classifyAcademicProfileError(
  status: number | null | undefined,
): AcademicProfileErrorKind {
  switch (status) {
    case 401:
      return 'unauthorized'
    case 403:
      return 'forbidden'
    case 404:
      return 'not-found'
    case 422:
      return 'validation'
    default:
      return 'error'
  }
}

export function getAcademicProfileErrorMessage(
  error: unknown,
  fallback: string,
): string {
  const apiError = getAcademicProfileApiError(error)

  if (apiError) {
    switch (apiError.status) {
      case 401:
        return 'Your session has expired. Please sign in again.'
      case 403:
        return 'You do not have permission to view or change academic records.'
      case 404:
        return 'The student or academic profile could not be found. Refresh and try again.'
      case 422: {
        const firstValidationError = Object.values(
          apiError.validationErrors,
        ).flat()[0]
        return firstValidationError ?? (apiError.message || fallback)
      }
      default:
        return apiError.message || fallback
    }
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return fallback
}

export function getAcademicProfileLoadErrorMessage(
  error: unknown,
  fallback: string,
): string {
  const apiError = getAcademicProfileApiError(error)

  if (apiError?.status === 404) {
    return 'The student or academic profile could not be found. Refresh and try again.'
  }

  if (apiError?.status === 422) {
    return 'The academic profile request was rejected. Refresh the page and try again.'
  }

  return getAcademicProfileErrorMessage(error, fallback)
}

export function getAcademicProfileLoadErrorCopy(
  kind: AcademicProfileErrorKind,
): { title: string; description: string } {
  switch (kind) {
    case 'unauthorized':
      return {
        title: 'Your session has expired',
        description: 'Sign in again to view academic records.',
      }
    case 'forbidden':
      return {
        title: 'Academic profile access denied',
        description:
          'You do not have permission to view this student\'s academic records.',
      }
    case 'not-found':
      return {
        title: 'Student not found',
        description:
          'This student record could not be found. Return to the student list and try again.',
      }
    case 'validation':
      return {
        title: 'Academic profile could not be loaded',
        description:
          'The request was rejected. Refresh the page and try again.',
      }
    case 'error':
      return {
        title: 'Academic profile could not be loaded',
        description:
          'The academic profile could not be retrieved. Please try again.',
      }
  }
}

// ---------- View state derivation ----------

export function deriveAcademicProfileView(
  state: AcademicProfileRequestState | null,
  key: string,
  hasContext: boolean,
): AcademicProfileView {
  if (!hasContext) {
    return {
      data: null,
      errorKind: null,
      errorMessage: null,
      isLoading: false,
    }
  }

  const current = state?.key === key ? state : null

  if (current === null) {
    return {
      data: null,
      errorKind: null,
      errorMessage: null,
      isLoading: true,
    }
  }

  if (current.status === 'success') {
    return {
      data: current.data,
      errorKind: null,
      errorMessage: null,
      isLoading: false,
    }
  }

  return {
    data: null,
    errorKind: current.kind,
    errorMessage: current.message,
    isLoading: false,
  }
}
