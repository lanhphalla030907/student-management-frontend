import { apiRequest } from '../../lib/api-client'
import type {
  AuthResponse,
  LoginCredentials,
  RegistrationDetails,
  AuthUser,
} from './types'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isUserRole(
  role: unknown,
): role is NonNullable<AuthUser['role']> {
  return (
    role === 'admin'
    || role === 'teacher'
    || role === 'parent'
    || role === 'user'
  )
}

function parseCurrentUser(value: unknown): AuthUser {
  if (
    !isRecord(value)
    || typeof value.id !== 'number'
    || typeof value.name !== 'string'
    || typeof value.email !== 'string'
  ) {
    throw new Error('The server returned an invalid authenticated user.')
  }

  return {
    id: value.id,
    name: value.name,
    email: value.email,
    role: isUserRole(value.role) ? value.role : null,
    teacher_id:
      value.teacher_id !== null && value.teacher_id !== undefined
        ? Number(value.teacher_id)
        : null,
  }
}

export const authService = {
  login(credentials: LoginCredentials): Promise<AuthResponse> {
    return apiRequest<AuthResponse>('login', {
      method: 'POST',
      body: credentials,
    })
  },

  register(details: RegistrationDetails): Promise<AuthResponse> {
    return apiRequest<AuthResponse>('register', {
      method: 'POST',
      body: details,
    })
  },

  currentUser(): Promise<AuthUser> {
    return apiRequest<unknown>('me').then(parseCurrentUser)
  },

  logout(): Promise<{ message: string }> {
    return apiRequest<{ message: string }>('logout', {
      method: 'POST',
    })
  },
}
