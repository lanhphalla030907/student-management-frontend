import { getParentApiError } from './parent-utils'
import type {
  CreateParentInput,
  ParentFieldErrors,
  ParentFormValues,
  ParentRecord,
  ParentRelationshipErrorKind,
  UpdateParentInput,
} from './types'

export const PARENT_PASSWORD_MIN_LENGTH = 8

export const PARENT_DELETE_CONSEQUENCE =
  'This permanently deletes the parent account and login. Parent–student links will be removed. Student records will not be deleted.'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function buildParentCollectionPath(): string {
  return 'parents'
}

export function buildParentPath(parentUserId: number | string): string {
  return `${buildParentCollectionPath()}/${encodeURIComponent(
    String(parentUserId),
  )}`
}

export function buildParentDetailsKey(
  parentUserId: number | string,
  retryCount: number,
): string {
  return JSON.stringify(['parent-details', String(parentUserId), retryCount])
}

export function parseParentId(value: string | undefined): number | null {
  if (!value) {
    return null
  }

  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
}

export function emptyParentFormValues(): ParentFormValues {
  return {
    full_name: '',
    email: '',
    phone: '',
    address: '',
    occupation: '',
    password: '',
    password_confirmation: '',
  }
}

export function getParentFormValues(
  parent: ParentRecord | null | undefined,
): ParentFormValues {
  if (!parent) {
    return emptyParentFormValues()
  }

  return {
    full_name: parent.full_name,
    email: parent.email,
    phone: parent.phone ?? '',
    address: parent.address ?? '',
    occupation: parent.occupation ?? '',
    password: '',
    password_confirmation: '',
  }
}

function trimmedOptional(value: string): string | null {
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

export function buildCreateParentInput(
  values: ParentFormValues,
): CreateParentInput {
  return {
    full_name: values.full_name.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    address: trimmedOptional(values.address),
    occupation: trimmedOptional(values.occupation),
    password: values.password,
    password_confirmation: values.password_confirmation,
  }
}

export function buildUpdateParentInput(
  values: ParentFormValues,
): UpdateParentInput {
  const input: UpdateParentInput = {
    full_name: values.full_name.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    address: trimmedOptional(values.address),
    occupation: trimmedOptional(values.occupation),
  }

  if (values.password) {
    input.password = values.password
    input.password_confirmation = values.password_confirmation
  }

  return input
}

export function validateParentForm(
  values: ParentFormValues,
  isEditing: boolean,
): ParentFieldErrors {
  const errors: ParentFieldErrors = {}
  const fullName = values.full_name.trim()
  const email = values.email.trim()
  const phone = values.phone.trim()

  if (!fullName) {
    errors.full_name = ['Full name is required.']
  } else if (fullName.length > 255) {
    errors.full_name = ['Full name must be 255 characters or fewer.']
  }

  if (!email) {
    errors.email = ['Email is required.']
  } else if (email.length > 255) {
    errors.email = ['Email must be 255 characters or fewer.']
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = ['Enter a valid email address.']
  }

  if (!phone) {
    errors.phone = ['Phone is required.']
  } else if (phone.length > 50) {
    errors.phone = ['Phone must be 50 characters or fewer.']
  }

  if (values.address.trim().length > 2000) {
    errors.address = ['Address must be 2000 characters or fewer.']
  }

  if (values.occupation.trim().length > 150) {
    errors.occupation = ['Occupation must be 150 characters or fewer.']
  }

  const password = values.password
  const confirmation = values.password_confirmation
  const shouldValidatePassword = !isEditing || Boolean(password || confirmation)

  if (shouldValidatePassword) {
    if (!password) {
      errors.password = [
        isEditing
          ? 'Enter a new password or leave both password fields blank.'
          : 'Password is required.',
      ]
    } else if (password.length < PARENT_PASSWORD_MIN_LENGTH) {
      errors.password = [
        `Password must be at least ${PARENT_PASSWORD_MIN_LENGTH} characters.`,
      ]
    }

    if (!confirmation) {
      errors.password_confirmation = [
        isEditing
          ? 'Confirm the new password or leave both password fields blank.'
          : 'Confirm the password.',
      ]
    } else if (password && password !== confirmation) {
      errors.password_confirmation = ['Password confirmation does not match.']
    }
  }

  return errors
}

export function isDuplicateParentEmailError(error: unknown): boolean {
  const apiError = getParentApiError(error)
  if (!apiError || apiError.status !== 422) {
    return false
  }

  const emailErrors = apiError.validationErrors.email?.join(' ') ?? ''
  return /already|taken|unique/i.test(emailErrors)
}

export function getParentAccountErrorMessage(
  error: unknown,
  fallback: string,
): string {
  const apiError = getParentApiError(error)

  if (!apiError) {
    return error instanceof Error && error.message ? error.message : fallback
  }

  switch (apiError.status) {
    case 401:
      return 'Your session has expired. Please sign in again.'
    case 403:
      return 'Only administrators can manage parent accounts.'
    case 404:
      return 'The parent account could not be found. It may have already been deleted.'
    case 409:
      return 'This parent account cannot be changed because related records still depend on it.'
    case 422: {
      if (isDuplicateParentEmailError(error)) {
        return 'A parent account with this email already exists.'
      }

      const firstValidationError = Object.values(
        apiError.validationErrors,
      ).flat()[0]
      return firstValidationError ?? (apiError.message || fallback)
    }
    default:
      return apiError.message || fallback
  }
}

export function getParentAccountErrorCopy(kind: ParentRelationshipErrorKind): {
  title: string
  description: string
} {
  switch (kind) {
    case 'unauthorized':
      return {
        title: 'Your session has expired',
        description: 'Sign in again to manage parent accounts.',
      }
    case 'forbidden':
      return {
        title: 'Parent management access denied',
        description: 'Only administrators can view or manage parent accounts.',
      }
    case 'not-found':
      return {
        title: 'Parent account not found',
        description:
          'This parent account could not be found. It may have already been deleted.',
      }
    case 'validation':
      return {
        title: 'Parent accounts could not be loaded',
        description:
          'The request was rejected. Refresh the page and try again.',
      }
    case 'error':
      return {
        title: 'Parent accounts could not be loaded',
        description:
          'The parent account data could not be retrieved. Please try again.',
      }
  }
}

export function getPageAfterDeletingLastItem(
  currentPage: number,
  itemCount: number,
): number {
  return itemCount <= 1 && currentPage > 1 ? currentPage - 1 : currentPage
}
