import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router'

import { useAuth } from '../../features/auth/useAuth'
import { ADMIN_PREVIEW_PROFILE } from '../../features/dashboard/mock-data'
import { ChevronDownIcon, LogoutIcon } from '../ui/icons'
import { getRoleLabel } from './navigation'

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)

  if (parts.length === 0) {
    return 'U'
  }

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function UserMenu() {
  const { logout, user } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) {
      return
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target

      if (
        !(target instanceof Node) ||
        !containerRef.current?.contains(target)
      ) {
        setOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  useEffect(() => {
    if (!open) {
      return
    }

    menuRef.current
      ?.querySelector<HTMLElement>('[data-menu-item="true"]')
      ?.focus()
  }, [open])

  const isAuthenticated = Boolean(user)
  const displayUser = user ?? ADMIN_PREVIEW_PROFILE

  const handleLogout = async () => {
    if (!isAuthenticated) {
      setOpen(false)
      navigate('/login')
      return
    }

    if (isLoggingOut) {
      return
    }

    setIsLoggingOut(true)
    setOpen(false)
    await logout()
    navigate('/login', { replace: true })
  }

  const roleLabel = getRoleLabel(displayUser.role)

  return (
    <div className="relative" ref={containerRef}>
      <button
        aria-controls={menuId}
        aria-expanded={open}
        aria-label={`Open account menu for ${displayUser.name}`}
        className="flex items-center gap-2 rounded-control p-1 pr-1.5 text-left transition-colors hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:pr-2.5"
        onClick={() => setOpen((current) => !current)}
        ref={triggerRef}
        type="button"
      >
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary"
        >
          {initialsFor(displayUser.name)}
        </span>
        <span className="hidden min-w-0 sm:block">
          <span className="block max-w-36 truncate text-sm font-medium text-ink">
            {displayUser.name}
          </span>
          <span className="block max-w-36 truncate text-xs text-muted">
            {roleLabel}
          </span>
        </span>
        <ChevronDownIcon
          className={`size-4 shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open ? (
        <div
          className="absolute right-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-card border border-line bg-surface p-2 shadow-[var(--shadow-menu)]"
          id={menuId}
          ref={menuRef}
        >
          <div className="rounded-control px-3 py-2.5">
            <p className="text-xs font-medium tracking-wide text-muted">
              {isAuthenticated ? 'Signed in as' : 'Admin workspace preview'}
            </p>
            <p className="mt-1 truncate text-sm font-medium text-ink">
              {displayUser.name}
            </p>
            <p className="truncate text-xs text-muted">{displayUser.email}</p>
            <p className="mt-1 text-xs text-muted">{roleLabel}</p>
          </div>
          <div className="my-1 border-t border-line" />
          <button
            className="flex min-h-9 w-full items-center gap-2 rounded-control px-3 text-sm font-medium text-ink transition-colors hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
            data-menu-item="true"
            disabled={isLoggingOut}
            onClick={() => void handleLogout()}
            type="button"
          >
            <LogoutIcon className="size-4 text-muted" />
            {!isAuthenticated
              ? 'Open sign in'
              : isLoggingOut
                ? 'Signing out...'
                : 'Sign out'}
          </button>
        </div>
      ) : null}
    </div>
  )
}
