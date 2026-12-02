import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '../ui/Button'
import { useAuth } from '../../features/auth/useAuth'

export function AppHeader() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  async function handleLogout() {
    setIsLoggingOut(true)
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="flex min-h-[4.5rem] items-center justify-between gap-4 border-b border-line bg-surface px-4 sm:px-6 lg:px-10">
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted sm:text-sm">
          Private school management
        </p>
        {user && (
          <p className="mt-0.5 truncate text-sm font-semibold text-ink">
            Welcome back, {user.name}
          </p>
        )}
      </div>
      <Button
        className="shrink-0"
        type="button"
        size="sm"
        variant="secondary"
        onClick={() => void handleLogout()}
        disabled={isLoggingOut}
      >
        {isLoggingOut ? 'Signing out…' : 'Sign out'}
      </Button>
    </header>
  )
}
