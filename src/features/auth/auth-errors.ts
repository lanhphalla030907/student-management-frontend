import { ApiError } from '../../lib/api-client'

export interface ApiErrorDetails {
  message: string
  fieldErrors: Record<string, string>
}

export function isApiStatusError(error: unknown, status: number): boolean {
  return error instanceof ApiError && error.status === status
}

export function getApiErrorDetails(error: unknown): ApiErrorDetails {
  if (error instanceof ApiError) {
    const fieldErrors = Object.fromEntries(
      Object.entries(error.validationErrors).map(([field, messages]) => [
        field,
        messages.join(' '),
      ]),
    )
    return {
      message: error.message,
      fieldErrors,
    }
  }

  return {
    message: error instanceof Error ? error.message : 'An unexpected error occurred.',
    fieldErrors: {},
  }
}
