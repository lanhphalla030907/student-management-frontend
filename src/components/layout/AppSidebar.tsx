import { useEffect, useRef } from 'react'
import { NavLink, useNavigate } from 'react-router'

import { useAuth } from '../../features/auth/useAuth'
import type { AuthUser, UserRole } from '../../features/auth/types'
import { ADMIN_PREVIEW_PROFILE } from '../../features/dashboard/mock-data'
import { CloseIcon, LogoutIcon } from '../ui/icons'
import {
  getNavLabel,
  getRoleLabel,
  getVisibleNavGroups,
} from './navigation'

interface AppSidebarProps {
  mobileOpen: boolean
  onMobileClose: () => void
}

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

function Brand() {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span
        aria-hidden="true"
        className="grid size-9 shrink-0 place-items-center rounded-control bg-primary text-sm font-semibold text-white"
      >
        S
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold tracking-tight text-ink">
          School Management
        </p>
        <p className="truncate text-xs leading-6 text-muted" lang="km">
          ការគ្រប់គ្រងសាលារៀន
        </p>
      </div>
    </div>
  )
}

interface SidebarPanelProps {
  user: AuthUser | null
  onClose?: () => void
}

function SidebarPanel({ user, onClose }: SidebarPanelProps) {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const role: UserRole = user?.role ?? ADMIN_PREVIEW_PROFILE.role
  const groups = getVisibleNavGroups(role)
  const name = user?.name ?? ADMIN_PREVIEW_PROFILE.name
  const roleLabel = getRoleLabel(role)
  const email = user?.email ?? ADMIN_PREVIEW_PROFILE.email
  const isAuthenticated = Boolean(user)

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-3 border-b border-line px-5 py-4">
        <Brand />
        {onClose ? (
          <button
            aria-label="Close navigation"
            className="ml-auto grid size-10 shrink-0 place-items-center rounded-control text-muted transition-colors hover:bg-canvas hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            onClick={onClose}
            type="button"
          >
            <CloseIcon className="size-4.5" />
          </button>
        ) : null}
      </div>

      {/*
        SCROLLBAR FIX:
        - `sidebar-scroll` is a custom class we'll define in CSS below.
        - It hides the scrollbar track by making it transparent,
          and makes the thumb thin, rounded, and subtle (light gray),
          turning darker on hover.
        - `overscroll-contain` prevents scroll chaining.
      */}
      <nav
        aria-label="Main navigation"
        className="sidebar-scroll flex-1 overflow-y-auto overscroll-contain px-3 py-4"
      >
        {groups.length === 0 ? (
          <p className="px-3 py-2 text-sm leading-6 text-muted">
            No school-management areas are available for this account.
          </p>
        ) : (
          groups.map((group) => (
            <div className="mb-5 last:mb-0" key={group.label}>
              <h2 className="px-3 pb-2 text-xs font-medium uppercase tracking-[0.08em] text-muted">
                {group.label}
              </h2>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon
                  const label = getNavLabel(item, role)

                  return (
                    <li key={`${group.label}-${item.to}`}>
                      <NavLink
                        className={({ isActive }) =>
                          `group relative flex min-h-10 items-center gap-3 rounded-control px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:min-h-9 ${
                            isActive
                              ? 'bg-primary-soft text-primary'
                              : 'text-muted hover:bg-canvas hover:text-ink'
                          }`
                        }
                        end={item.end}
                        onClick={onClose}
                        to={item.to}
                      >
                        {({ isActive }) => (
                          <>
                            <span
                              aria-hidden="true"
                              className={`absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full ${
                                isActive ? 'bg-primary' : 'bg-transparent'
                              }`}
                            />
                            <Icon
                              className={`size-4.5 shrink-0 ${
                                isActive
                                  ? 'text-primary'
                                  : 'text-muted group-hover:text-ink'
                              }`}
                            />
                            <span className="truncate">{label}</span>
                          </>
                        )}
                      </NavLink>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))
        )}
      </nav>

      <div className="mt-auto border-t border-line p-3">
        <div className="flex items-center gap-3 rounded-control px-2 py-2">
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-canvas text-xs font-semibold text-muted"
          >
            {initialsFor(name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink">{name}</p>
            <p className="truncate text-xs text-muted">
              {email ?? roleLabel}
            </p>
          </div>
          <button
            aria-label={isAuthenticated ? 'Sign out' : 'Sign in'}
            className="grid size-10 shrink-0 place-items-center rounded-control text-muted transition-colors hover:bg-canvas hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:size-9"
            onClick={() => {
              if (isAuthenticated) {
                void logout()
                return
              }
              onClose?.()
              navigate('/login')
            }}
            title={isAuthenticated ? 'Sign out' : 'Sign in'}
            type="button"
          >
            <LogoutIcon className="size-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

export function AppSidebar({ mobileOpen, onMobileClose }: AppSidebarProps) {
  const { user } = useAuth()
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) {
      return
    }

    if (mobileOpen) {
      if (!dialog.open) {
        dialog.showModal()
      }
    } else if (dialog.open) {
      dialog.close()
    }
  }, [mobileOpen])

  return (
    <>
      <aside
        aria-label="Application sidebar"
        className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-sidebar lg:shrink-0 lg:flex-col lg:border-r lg:border-line lg:bg-surface"
      >
        <SidebarPanel user={user} />
      </aside>

      <dialog
        aria-labelledby="mobile-navigation-title"
        className="app-drawer fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-sidebar max-w-[calc(100vw-3rem)] border-0 bg-surface p-0 shadow-[var(--shadow-dialog)]"
        id="mobile-navigation"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            onMobileClose()
          }
        }}
        onClose={onMobileClose}
        ref={dialogRef}
      >
        <h2 className="sr-only" id="mobile-navigation-title">
          Main navigation
        </h2>
        <SidebarPanel onClose={onMobileClose} user={user} />
      </dialog>
    </>
  )
}