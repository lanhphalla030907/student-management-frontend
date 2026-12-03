import { Navigate } from 'react-router'
import { DashboardPage } from '../../../app/DashboardPage'
import { useAuth } from '../useAuth'
import { canAccessRoute } from '../role-access'
import {
  ForbiddenPage,
  ParentPortalPage,
  RestrictedHomePage,
} from './AccessPages'

export function RoleHomePage() {
  const auth = useAuth()

  if (auth.status !== 'authenticated' || !auth.user) {
    return <Navigate to="/login" replace />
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
