const AUTH_TOKEN_KEY = 'school-management.auth-token'

export const AUTH_SESSION_INVALIDATED_EVENT =
  'school-management:auth-session-invalidated'

export function getAuthToken(): string | null {
  return window.sessionStorage.getItem(AUTH_TOKEN_KEY)
}

export function setAuthToken(token: string): void {
  window.sessionStorage.setItem(AUTH_TOKEN_KEY, token)
}

export function clearAuthToken(): void {
  window.sessionStorage.removeItem(AUTH_TOKEN_KEY)
}

export function invalidateAuthSession(): void {
  clearAuthToken()
  window.dispatchEvent(new Event(AUTH_SESSION_INVALIDATED_EVENT))
}
