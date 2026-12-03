import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react'
import {
  AUTH_SESSION_INVALIDATED_EVENT,
  clearAuthToken,
  getAuthToken,
  setAuthToken,
} from '../../lib/auth-token'
import { getApiErrorDetails, isApiStatusError } from './auth-errors'
import { authService } from './auth-service'
import { AuthContext } from './AuthContext'
import type {
  AuthUser,
  LoginCredentials,
  RegistrationDetails,
} from './types'

type AuthState =
  | { status: 'loading'; user: null; error: null }
  | { status: 'authenticated'; user: AuthUser; error: null }
  | { status: 'unauthenticated'; user: null; error: null }
  | { status: 'error'; user: null; error: string }

function getCurrentUserErrorState(error: unknown): AuthState {
  if (isApiStatusError(error, 401)) {
    return { status: 'unauthenticated', user: null, error: null }
  }

  return {
    status: 'error',
    user: null,
    error: getApiErrorDetails(error).message,
  }
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<AuthState>(() => ({
    status: getAuthToken() ? 'loading' : 'unauthenticated',
    user: null,
    error: null,
  }))
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    const handleAuthSessionInvalidated = () => {
      setState((current) =>
        current.status === 'unauthenticated'
          ? current
          : { status: 'unauthenticated', user: null, error: null },
      )
    }

    window.addEventListener(
      AUTH_SESSION_INVALIDATED_EVENT,
      handleAuthSessionInvalidated,
    )
    return () => {
      window.removeEventListener(
        AUTH_SESSION_INVALIDATED_EVENT,
        handleAuthSessionInvalidated,
      )
    }
  }, [])

  const refreshCurrentUser = useCallback(async () => {
    if (!getAuthToken()) {
      setState({ status: 'unauthenticated', user: null, error: null })
      return
    }

    setState({ status: 'loading', user: null, error: null })
    try {
      const user = await authService.currentUser()
      setState({ status: 'authenticated', user, error: null })
    } catch (error) {
      setState(getCurrentUserErrorState(error))
    }
  }, [])

  useEffect(() => {
    if (!getAuthToken()) {
      return
    }

    let active = true
    void authService.currentUser().then(
      (user) => {
        if (active) {
          setState({ status: 'authenticated', user, error: null })
        }
      },
      (error: unknown) => {
        if (active) {
          setState(getCurrentUserErrorState(error))
        }
      },
    )
    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (credentials: LoginCredentials) => {
    const response = await authService.login(credentials)
    setAuthToken(response.token)
    setNotice(null)
    try {
      const user = await authService.currentUser()
      setState({ status: 'authenticated', user, error: null })
    } catch (error) {
      setState(getCurrentUserErrorState(error))
      throw error
    }
  }, [])

  const register = useCallback(async (details: RegistrationDetails) => {
    const response = await authService.register(details)
    setAuthToken(response.token)
    setNotice(null)
    try {
      const user = await authService.currentUser()
      setState({ status: 'authenticated', user, error: null })
    } catch (error) {
      setState(getCurrentUserErrorState(error))
      throw error
    }
  }, [])

  const logout = useCallback(async () => {
    let logoutNotice = 'You have been signed out.'
    try {
      await authService.logout()
    } catch (error) {
      logoutNotice = `Signed out locally, but the server could not revoke the token: ${
        getApiErrorDetails(error).message
      }`
    } finally {
      clearAuthToken()
      setState({ status: 'unauthenticated', user: null, error: null })
      setNotice(logoutNotice)
    }
  }, [])

  const clearNotice = useCallback(() => setNotice(null), [])

  const value = useMemo(
    () => ({
      status: state.status,
      user: state.user,
      error: state.error,
      notice,
      login,
      register,
      logout,
      refreshCurrentUser,
      clearNotice,
    }),
    [state, notice, login, register, logout, refreshCurrentUser, clearNotice],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
