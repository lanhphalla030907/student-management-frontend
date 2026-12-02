import { Outlet } from 'react-router'
import { AppHeader } from './AppHeader'
import { AppSidebar } from './AppSidebar'

export function AppLayout() {
  return (
    <div className="min-h-screen bg-canvas text-ink md:flex">
      <AppSidebar />
      <div className="min-w-0 flex-1">
        <AppHeader />
        <main className="px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
