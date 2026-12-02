import { apiRequest } from '../../lib/api-client'
import type {
  AuthResponse,
  LoginCredentials,
  RegistrationDetails,
  AuthUser,
} from './types'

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
    return apiRequest<AuthUser>('me')
  },

  logout(): Promise<{ message: string }> {
    return apiRequest<{ message: string }>('logout', {
      method: 'POST',
    })
  },
}
