export type UserRole = 'admin' | 'teacher' | 'parent' | 'user'

export interface AuthUser {
  id: number
  name: string
  email: string
  role: UserRole | null
  teacher_id: number | null
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegistrationDetails {
  name: string
  email: string
  password: string
  password_confirmation: string
}

export interface AuthResponse {
  message: string
  user: Pick<AuthUser, 'id' | 'name' | 'email'>
  token: string
}
