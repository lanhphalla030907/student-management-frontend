import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router'

import {
  ADMIN_NOTIFICATIONS,
  ADMIN_PREVIEW_PROFILE,
  DASHBOARD_DATASETS,
} from '../../features/dashboard/mock-data'
import { useAuth } from '../../features/auth/useAuth'
import { Badge } from '../ui/Badge'
import { Breadcrumb } from '../ui/Breadcrumb'
import { BellIcon, CloseIcon, MenuIcon, SearchIcon } from '../ui/icons'
import { getCurrentNavContext } from './navigation'
import { UserMenu } from './UserMenu'

interface AppHeaderProps {
  isNavigationOpen: boolean
  onOpenNavigation: () => void
}

export function AppHeader({
  isNavigationOpen,
  onOpenNavigation,
}: AppHeaderProps) {
  const { user } = useAuth()
  const location = useLocation()
  const effectiveRole = user?.role ?? ADMIN_PREVIEW_PROFILE.role
  const context = getCurrentNavContext(location.pathname, effectiveRole)
  const currentLabel = context?.label ?? 'School Management'
  const breadcrumbItems = context
    ? [{ label: context.groupLabel }, { label: context.label }]
    : [{ label: 'School Management' }]

  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [readIds, setReadIds] = useState<string[]>([])

  const searchRef = useRef<HTMLDivElement>(null)
  const notificationsRef = useRef<HTMLDivElement>(null)
  const searchDropdownId = useId()
  const notificationsMenuId = useId()

  const searchMatches = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) {
      return []
    }

    return DASHBOARD_DATASETS['term-1'].students
      .filter(
        (student) =>
          student.name.toLowerCase().includes(query) ||
          student.studentCode.toLowerCase().includes(query) ||
          student.classGroup.toLowerCase().includes(query),
      )
      .slice(0, 5)
  }, [searchQuery])

  const notifications = useMemo(
    () =>
      ADMIN_NOTIFICATIONS.map((item) => ({
        ...item,
        unread: item.unread && !readIds.includes(item.id),
      })),
    [readIds],
  )
  const unreadCount = notifications.filter((item) => item.unread).length

  useEffect(() => {
    if (!searchOpen && !notificationsOpen) {
      return
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target
      if (!(target instanceof Node)) {
        return
      }

      if (searchOpen && !searchRef.current?.contains(target)) {
        setSearchOpen(false)
      }
      if (notificationsOpen && !notificationsRef.current?.contains(target)) {
        setNotificationsOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSearchOpen(false)
        setNotificationsOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [searchOpen, notificationsOpen])

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface">
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center gap-3 px-4 sm:px-6 lg:px-8 xl:px-10">
        <button
          aria-controls="mobile-navigation"
          aria-expanded={isNavigationOpen}
          aria-haspopup="dialog"
          aria-label="Open navigation"
          className="grid size-10 shrink-0 place-items-center rounded-control border border-line text-muted transition-colors hover:bg-canvas hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:hidden"
          onClick={onOpenNavigation}
          type="button"
        >
          <MenuIcon className="size-5" />
        </button>

        <div className="min-w-0 flex-1">
          <Breadcrumb className="hidden sm:block" items={breadcrumbItems} />
          <p className="truncate text-sm font-semibold text-ink sm:hidden">
            {currentLabel}
          </p>
        </div>

        <div className="relative hidden w-64 md:block lg:w-72" ref={searchRef}>
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            aria-controls={searchDropdownId}
            aria-expanded={searchOpen && searchQuery.trim().length > 0}
            aria-label="Quick student lookup"
            className="h-9 w-full rounded-control border border-line bg-canvas pl-9 pr-8 text-sm text-ink transition placeholder:text-muted/75 focus-visible:border-primary focus-visible:bg-surface focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:outline-none"
            onChange={(event) => {
              setSearchQuery(event.target.value)
              setSearchOpen(true)
            }}
            onFocus={() => {
              if (searchQuery.trim().length > 0) {
                setSearchOpen(true)
              }
            }}
            placeholder="Find student or class…"
            type="search"
            value={searchQuery}
          />
          {searchQuery ? (
            <button
              aria-label="Clear search"
              className="absolute right-1.5 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded text-muted hover:text-ink"
              onClick={() => {
                setSearchQuery('')
                setSearchOpen(false)
              }}
              type="button"
            >
              <CloseIcon className="size-3.5" />
            </button>
          ) : null}

          {searchOpen && searchQuery.trim().length > 0 ? (
            <div
              className="absolute left-0 right-0 top-full z-50 mt-2 rounded-card border border-line bg-surface p-1.5 shadow-[var(--shadow-menu)]"
              id={searchDropdownId}
              role="region"
              aria-label="Quick search results"
            >
              {searchMatches.length === 0 ? (
                <p className="px-3 py-2.5 text-xs text-muted">
                  No students matched &ldquo;{searchQuery.trim()}&rdquo;.
                </p>
              ) : (
                <ul className="divide-y divide-line">
                  {searchMatches.map((student) => (
                    <li key={student.id}>
                      <a
                        className="flex items-center justify-between gap-2 rounded-control px-2.5 py-2 text-left transition-colors hover:bg-canvas"
                        href="#student-directory"
                        onClick={() => setSearchOpen(false)}
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-ink">
                            {student.name}
                          </span>
                          <span className="block truncate text-xs text-muted">
                            {student.studentCode} · {student.classGroup}
                          </span>
                        </span>
                        <span className="shrink-0 text-xs font-medium text-primary tabular-nums">
                          {student.attendanceRate === null
                            ? 'No data'
                            : `${student.attendanceRate.toFixed(1)}%`}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : null}
        </div>

        <Badge className="hidden xl:inline-flex" variant="info">
          SY 2026–2027 · Term 1
        </Badge>

        <div className="relative" ref={notificationsRef}>
          <button
            aria-controls={notificationsMenuId}
            aria-expanded={notificationsOpen}
            aria-label={`Notifications (${unreadCount} unread)`}
            className="relative grid size-10 shrink-0 place-items-center rounded-control border border-line text-muted transition-colors hover:bg-canvas hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            onClick={() => setNotificationsOpen((current) => !current)}
            type="button"
          >
            <BellIcon className="size-4.5" />
            {unreadCount > 0 ? (
              <span
                aria-hidden="true"
                className="absolute right-2 top-2 size-2 rounded-full bg-danger-600 ring-2 ring-surface"
              />
            ) : null}
          </button>

          {notificationsOpen ? (
            <div
              className="absolute right-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-card border border-line bg-surface p-2 shadow-[var(--shadow-menu)]"
              id={notificationsMenuId}
            >
              <div className="flex items-center justify-between px-2.5 py-2">
                <div>
                  <p className="text-sm font-semibold text-ink">Notifications</p>
                  <p className="text-xs text-muted">
                    {unreadCount} unread school alerts
                  </p>
                </div>
                {unreadCount > 0 ? (
                  <button
                    className="text-xs font-medium text-primary hover:text-primary-hover"
                    onClick={() =>
                      setReadIds(ADMIN_NOTIFICATIONS.map((item) => item.id))
                    }
                    type="button"
                  >
                    Mark all read
                  </button>
                ) : null}
              </div>
              <div className="my-1 border-t border-line" />
              <ul className="max-h-72 space-y-1 overflow-y-auto">
                {notifications.map((item) => (
                  <li
                    className={`rounded-control px-2.5 py-2 transition-colors ${
                      item.unread ? 'bg-primary-soft/60' : 'hover:bg-canvas'
                    }`}
                    key={item.id}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-ink">
                        {item.title}
                      </p>
                      <span className="shrink-0 text-[11px] text-muted">
                        {item.time}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-4 text-muted">
                      {item.detail}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <UserMenu />
      </div>
    </header>
  )
}
