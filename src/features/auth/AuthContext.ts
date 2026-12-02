import { createContext } from 'react'
import type {
  AuthUser,
  LoginCredentials,
  RegistrationDetails,
} from './types'

export interface AuthContextValue {
  status: 'loading' | 'authenticated' | 'unauthenticated' | 'error'
  user: AuthUser | null
  error: string | null
  notice: string | null
  login(credentials: LoginCredentials): Promise<void>
  register(details: RegistrationDetails): Promise<void>
  logout(): Promise<void>
  refreshCurrentUser(): Promise<void>
  clearNotice(): void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
