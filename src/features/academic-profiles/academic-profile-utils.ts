import type {
  StudentAcademicProfileData,
  StudentType,
  UpdateStudentAcademicProfileFormValues,
  UpdateStudentAcademicProfileInput,
  AcademicProfileErrorKind,
} from './types'

export const STUDENT_TYPE_OPTIONS: ReadonlyArray<{
  value: StudentType
  label: string
}> = [
  { value: 'new', label: 'New' },
  { value: 'transferred', label: 'Transferred' },
  { value: 'returning', label: 'Returning' },
]

export function isStudentType(value: string): value is StudentType {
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

  const dateOnly = value.trim().slice(0, 10)
  const [year, month, day] = dateOnly.split('-').map(Number)

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day)
  ) {
    return value.trim()
  }

  const date = new Date(Date.UTC(year, month - 1, day))

  if (Number.isNaN(date.getTime())) {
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

  return value.trim().slice(0, 10)
}

export function getEnrollmentStatusLabel(
  status: string | null | undefined,
): string {
  if (!status || !status.trim()) {
    return 'Not enrolled'
  }

  return status.charAt(0).toUpperCase() + status.slice(1)
}

export function getAcademicProfileFormValues(
  profile: StudentAcademicProfileData | null | undefined,
): UpdateStudentAcademicProfileFormValues {
  return {
    admission_date: toDateInputValue(profile?.admission_date),
    student_type: profile?.student_type ?? '',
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
    student_type: values.student_type ? values.student_type : null,
    graduation_date: optionalValue(values.graduation_date),
  }
}

export function hasCurrentEnrollments(
  profile: StudentAcademicProfileData | null | undefined,
): boolean {
  return Boolean(profile?.current_enrollments?.length)
}

export function buildStudentAcademicProfilePath(
  studentId: number | string,
): string {
  return `students/${encodeURIComponent(String(studentId))}/academic-profile`
}

export function buildStudentAcademicProfileKey(
  studentId: number,
  retryCount: number,
): string {
  return JSON.stringify(['student-academic-profile', studentId, retryCount])
}

// ---------- Error handling ----------

interface AcademicProfileApiErrorLike {
  status: number
  message: string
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

  return {
    status: error.status,
    message,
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
      case 422:
        return apiError.message || fallback
      default:
        return apiError.message || fallback
    }
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return fallback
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
        description: 'You do not have permission to view this student\'s academic records.',
      }
    case 'not-found':
      return {
        title: 'Student not found',
        description: 'This student record could not be found. Return to the student list and try again.',
      }
    case 'validation':
      return {
        title: 'Academic profile could not be loaded',
        description: 'The request was rejected. Refresh the page and try again.',
      }
    case 'error':
      return {
        title: 'Academic profile could not be loaded',
        description: 'The academic profile could not be retrieved. Please try again.',
      }
  }
}

// ---------- View state derivation ----------

export type AcademicProfileState =
  | { key: string; status: 'success'; data: StudentAcademicProfileData }
  | {
      key: string
      status: 'error'
      kind: AcademicProfileErrorKind
      message: string
    }

export interface AcademicProfileView {
  data: StudentAcademicProfileData | null
  errorKind: AcademicProfileErrorKind | null
  errorMessage: string | null
  isLoading: boolean
}

export function deriveAcademicProfileView(
  state: AcademicProfileState | null,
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
