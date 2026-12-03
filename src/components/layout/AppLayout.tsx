import { useCallback, useEffect, useState } from 'react'
import { Outlet } from 'react-router'

import { AppHeader } from './AppHeader'
import { AppSidebar } from './AppSidebar'

export function AppLayout() {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)

  const closeMobileNav = useCallback(() => {
    setIsMobileNavOpen(false)
  }, [])

  const openMobileNav = useCallback(() => {
    setIsMobileNavOpen(true)
  }, [])

  useEffect(() => {
    const handlePopState = () => {
      closeMobileNav()
    }

    window.addEventListener('popstate', handlePopState)

    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [closeMobileNav])

  useEffect(() => {
    if (!isMobileNavOpen) {
      return
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [isMobileNavOpen])

  useEffect(() => {
    const desktopQuery = window.matchMedia('(min-width: 1024px)')
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        closeMobileNav()
      }
    }

    desktopQuery.addEventListener('change', handleChange)

    return () => {
      desktopQuery.removeEventListener('change', handleChange)
    }
  }, [closeMobileNav])

  return (
    <div className="min-h-screen bg-canvas text-ink lg:flex">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:border focus:border-line focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-ink focus:shadow-[var(--shadow-menu)] focus:outline-2 focus:outline-offset-2 focus:outline-primary"
        href="#main-content"
      >
        Skip to content
      </a>

      <AppSidebar
        mobileOpen={isMobileNavOpen}
        onMobileClose={closeMobileNav}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader
          isNavigationOpen={isMobileNavOpen}
          onOpenNavigation={openMobileNav}
        />

        <main
          className="flex-1 px-4 py-6 focus:outline-none sm:px-6 lg:px-8 xl:px-10"
          id="main-content"
          tabIndex={-1}
        >
          <div className="mx-auto w-full max-w-[1440px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
