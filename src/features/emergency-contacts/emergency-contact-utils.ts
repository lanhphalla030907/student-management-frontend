import type {
  CreateEmergencyContactInput,
  EmergencyContact,
  EmergencyContactErrorKind,
  EmergencyContactFieldErrors,
  EmergencyContactFormValues,
  EmergencyContactRequestState,
  EmergencyContactsView,
  UpdateEmergencyContactInput,
} from './types'

interface EmergencyContactApiErrorLike {
  status: number
  message: string
  validationErrors: EmergencyContactFieldErrors
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function getEmergencyContactApiError(
  error: unknown,
): EmergencyContactApiErrorLike | null {
  if (!isRecord(error) || typeof error.status !== 'number') {
    return null
  }

  const message = typeof error.message === 'string' ? error.message : ''

  const validationErrors: EmergencyContactFieldErrors = {}
  if (isRecord(error.validationErrors)) {
    for (const [field, messages] of Object.entries(error.validationErrors)) {
      if (Array.isArray(messages)) {
        const validMessages = messages.filter(
          (message): message is string => typeof message === 'string',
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

export function classifyEmergencyContactError(
  status: number | null | undefined,
): EmergencyContactErrorKind {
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

export function getEmergencyContactErrorMessage(
  error: unknown,
  fallback: string,
): string {
  const apiError = getEmergencyContactApiError(error)

  if (apiError) {
    switch (apiError.status) {
      case 401:
        return 'Your session has expired. Please sign in again.'
      case 403:
        return 'Only administrators can manage emergency contacts.'
      case 404:
        return 'The requested student or emergency contact could not be found. Refresh and try again.'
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

export function getEmergencyContactsLoadErrorMessage(
  error: unknown,
  fallback: string,
): string {
  const apiError = getEmergencyContactApiError(error)

  if (apiError?.status === 404) {
    return 'The student record could not be found. Return to the student list and try again.'
  }

  if (apiError?.status === 422) {
    return 'The emergency contact list request was rejected. Refresh the page and try again.'
  }

  return getEmergencyContactErrorMessage(error, fallback)
}

export function getEmergencyContactsLoadErrorCopy(
  kind: EmergencyContactErrorKind,
): {
  title: string
  description: string
} {
  switch (kind) {
    case 'unauthorized':
      return {
        title: 'Your session has expired',
        description: 'Sign in again to manage emergency contacts.',
      }
    case 'forbidden':
      return {
        title: 'Emergency contact access denied',
        description:
          'Only administrators can view or change emergency contacts.',
      }
    case 'not-found':
      return {
        title: 'Student not found',
        description:
          'This student record could not be found. Return to the student list and try again.',
      }
    case 'validation':
      return {
        title: 'Emergency contacts could not be loaded',
        description:
          'The request was rejected. Refresh the page and try again.',
      }
    case 'error':
      return {
        title: 'Emergency contacts could not be loaded',
        description:
          'The emergency contacts could not be retrieved. Please try again.',
      }
  }
}

export function deriveEmergencyContactsView(
  state: EmergencyContactRequestState | null,
  key: string,
  hasContext: boolean,
): EmergencyContactsView {
  if (!hasContext) {
    return {
      contacts: null,
      errorKind: null,
      errorMessage: null,
      isLoading: false,
    }
  }

  const current = state?.key === key ? state : null
  if (current === null) {
    return {
      contacts: null,
      errorKind: null,
      errorMessage: null,
      isLoading: true,
    }
  }

  if (current.status === 'success') {
    return {
      contacts: sortEmergencyContacts(current.data),
      errorKind: null,
      errorMessage: null,
      isLoading: false,
    }
  }

  return {
    contacts: null,
    errorKind: current.kind,
    errorMessage: current.message,
    isLoading: false,
  }
}

export function getEmergencyContactFieldErrors(
  error: unknown,
): EmergencyContactFieldErrors {
  return getEmergencyContactApiError(error)?.validationErrors ?? {}
}

export function getEmergencyContactFieldError(
  fieldErrors: EmergencyContactFieldErrors,
  field: string,
): string | undefined {
  return fieldErrors[field]?.join(' ')
}

export function buildStudentEmergencyContactsPath(
  studentId: number | string,
): string {
  return `students/${encodeURIComponent(String(studentId))}/emergency-contacts`
}

export function buildStudentEmergencyContactPath(
  studentId: number | string,
  contactId: number | string,
): string {
  return `${buildStudentEmergencyContactsPath(studentId)}/${encodeURIComponent(
    String(contactId),
  )}`
}

export function buildEmergencyContactsKey(
  studentId: number,
  retryCount: number,
): string {
  return JSON.stringify(['student-emergency-contacts', studentId, retryCount])
}

export function sortEmergencyContacts(
  contacts: readonly EmergencyContact[],
): EmergencyContact[] {
  return [...contacts].sort((left, right) => {
    if (left.is_primary !== right.is_primary) {
      return left.is_primary ? -1 : 1
    }

    return left.id - right.id
  })
}

export function getPrimaryEmergencyContact(
  contacts: readonly EmergencyContact[],
): EmergencyContact | null {
  return contacts.find((contact) => contact.is_primary) ?? null
}

export function getEmergencyContactInitials(contactName: string): string {
  return contactName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase()
}

export function getEmergencyContactFormValues(
  contact: EmergencyContact | null | undefined,
): EmergencyContactFormValues {
  return {
    contact_name: contact?.contact_name ?? '',
    relationship: contact?.relationship ?? '',
    phone: contact?.phone ?? '',
    alternative_phone: contact?.alternative_phone ?? '',
    address: contact?.address ?? '',
    is_primary: contact?.is_primary ?? false,
  }
}

function optionalValue(value: string): string | null {
  const trimmed = value.trim()

  return trimmed ? trimmed : null
}

export function buildCreateEmergencyContactInput(
  values: EmergencyContactFormValues,
): CreateEmergencyContactInput {
  return {
    contact_name: values.contact_name.trim(),
    relationship: values.relationship.trim(),
    phone: values.phone.trim(),
    alternative_phone: optionalValue(values.alternative_phone),
    address: optionalValue(values.address),
    is_primary: values.is_primary,
  }
}

export function buildUpdateEmergencyContactInput(
  values: EmergencyContactFormValues,
): UpdateEmergencyContactInput {
  return buildCreateEmergencyContactInput(values)
}

export function buildSetPrimaryEmergencyContactInput(): UpdateEmergencyContactInput {
  return { is_primary: true }
}

export function isEmergencyContactFormValid(
  values: EmergencyContactFormValues,
): boolean {
  return Boolean(
    values.contact_name.trim() &&
      values.relationship.trim() &&
      values.phone.trim(),
  )
}

export function canSubmitEmergencyContact({
  isSubmitting,
  values,
}: {
  isSubmitting: boolean
  values: EmergencyContactFormValues
}): boolean {
  return !isSubmitting && isEmergencyContactFormValid(values)
}
