import { Navigate } from 'react-router'
import { DashboardPage } from '../../../app/DashboardPage'
import { LoadingState } from '../../../components/ui/Feedback'
import { useAuth } from '../useAuth'
import { canAccessRoute } from '../role-access'
import {
  ForbiddenPage,
  ParentPortalPage,
  RestrictedHomePage,
} from './AccessPages'

export function RoleHomePage() {
  const auth = useAuth()

  if (auth.status === 'loading') {
    return (
      <div className="grid min-h-[50vh] place-items-center p-6">
        <LoadingState label="Checking your session…" />
      </div>
    )
  }

  if (auth.status !== 'authenticated' || !auth.user) {
    return <DashboardPage />
  }

  const { role } = auth.user

  if (canAccessRoute('overview', role)) {
    return <DashboardPage />
  }

  if (role === 'teacher' && canAccessRoute('attendance', role)) {
    return <Navigate to="/attendance" replace />
  }

  if (canAccessRoute('parentPortal', role)) {
    return <ParentPortalPage />
  }

  if (role === 'user') {
    return <RestrictedHomePage />
  }

  return <ForbiddenPage />
}
