import { Navigate, Outlet, useLocation } from 'react-router'
import { ErrorState, LoadingState } from '../../../components/ui/Feedback'
import { useAuth } from '../useAuth'
import type { RoutePermission } from '../role-access'
import { canAccessRoute } from '../role-access'
import { ForbiddenPage } from '../pages/AccessPages'

export function RequireAuth() {
  const auth = useAuth()
  const location = useLocation()

  if (auth.status === 'loading') {
    return (
      <main className="grid min-h-screen place-items-center p-6">
        <LoadingState label="Checking your session…" />
      </main>
    )
  }

  if (auth.status === 'error') {
    return (
      <main className="grid min-h-screen place-items-center bg-canvas p-6">
        <ErrorState
          title="Could not verify your session"
          description={auth.error ?? 'Please try checking your session again.'}
          onRetry={() => void auth.refreshCurrentUser()}
        />
      </main>
    )
  }

  if (auth.status === 'unauthenticated') {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    )
  }

  return <Outlet />
}

export function GuestOnly() {
  const auth = useAuth()

  if (auth.status === 'loading') {
    return (
      <main className="grid min-h-screen place-items-center p-6">
        <LoadingState label="Checking your session…" />
      </main>
    )
  }

  if (auth.status === 'authenticated') {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export function RequireRole({ route }: { route: RoutePermission }) {
  const auth = useAuth()

  if (auth.status !== 'authenticated' || !auth.user) {
    return <Navigate to="/login" replace />
  }

  if (!canAccessRoute(route, auth.user.role)) {
    return <ForbiddenPage />
  }

  return <Outlet />
}
