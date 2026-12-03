import { useLocation } from 'react-router'

import { useAuth } from '../../features/auth/useAuth'
import { Breadcrumb } from '../ui/Breadcrumb'
import { MenuIcon } from '../ui/icons'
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
  const context = getCurrentNavContext(location.pathname, user?.role ?? null)
  const currentLabel = context?.label ?? 'School Management'
  const breadcrumbItems = context
    ? [{ label: context.groupLabel }, { label: context.label }]
    : [{ label: 'School Management' }]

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

        <UserMenu />
      </div>
    </header>
  )
}
