import { getAuthToken, invalidateAuthSession } from './auth-token'

type ApiRequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown
}

type ValidationErrors = Record<string, string[]>

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function getResponseMessage(data: unknown): string | undefined {
  if (typeof data === 'string' && data.trim()) {
    return data
  }

  if (isRecord(data) && typeof data.message === 'string') {
    return data.message
  }

  return undefined
}

function getValidationErrors(data: unknown): ValidationErrors {
  if (!isRecord(data) || !isRecord(data.errors)) {
    return {}
  }

  const errors: ValidationErrors = {}
  for (const [field, value] of Object.entries(data.errors)) {
    if (typeof value === 'string') {
      errors[field] = [value]
    } else if (Array.isArray(value)) {
      const messages = value.filter(
        (message): message is string => typeof message === 'string',
      )
      if (messages.length > 0) {
        errors[field] = messages
      }
    }
  }

  return errors
}

function unwrapResponse<T>(data: unknown): T {
  if (!isRecord(data) || !Object.hasOwn(data, 'data')) {
    return data as T
  }

  const isApiEnvelope =
    typeof data.success === 'boolean' && typeof data.message === 'string'
  const isResourceEnvelope = Object.keys(data).every((key) =>
    ['data', 'links', 'meta'].includes(key),
  )

  if (isApiEnvelope && Object.hasOwn(data, 'pagination')) {
    return data as T
  }

  return (isApiEnvelope || isResourceEnvelope ? data.data : data) as T
}

export class ApiError extends Error {
  public readonly status: number
  public readonly data: unknown
  public readonly validationErrors: ValidationErrors

  constructor(
    status: number,
    data: unknown,
    message?: string,
  ) {
    super(message ?? getResponseMessage(data) ?? `API request failed with status ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.data = data
    this.validationErrors = getValidationErrors(data)
  }
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const baseUrl = import.meta.env.VITE_API_BASE_URL
  if (!baseUrl) {
    throw new Error('VITE_API_BASE_URL is not configured.')
  }

  const headers = new Headers(options.headers)
  headers.set('Accept', 'application/json')
  const token = getAuthToken()
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }
  if (options.body !== undefined && !headers.has('Content-Type')) {
    if (!(options.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json')
    }
  }

  const url = `${baseUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`
  const response = await fetch(url, {
    ...options,
    headers,
    body:
      options.body === undefined
        ? undefined
        : options.body instanceof FormData
          ? options.body
          : JSON.stringify(options.body),
  })
  const responseText = await response.text()
  let data: unknown
  if (responseText) {
    try {
      data = JSON.parse(responseText) as unknown
    } catch {
      if (response.ok) {
        throw new ApiError(
          response.status,
          undefined,
          'The server returned an invalid JSON response.',
        )
      }
      data = responseText
    }
  }

  if (!response.ok) {
    if (response.status === 401) {
      invalidateAuthSession()
    }

    throw new ApiError(response.status, data)
  }

  return unwrapResponse<T>(data)
}
