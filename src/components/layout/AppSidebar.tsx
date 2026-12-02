import { NavLink } from 'react-router'

type NavItem = {
  to: string
  label: string
  icon: React.ReactNode
  end?: boolean
}

const navItems: NavItem[] = [
  {
    to: '/',
    label: 'Overview',
    end: true,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l9-9 9 9M5 10v10a1 1 0 001 1h4v-6h4v6h4a1 1 0 001-1V10" />
      </svg>
    ),
  },
  {
    to: '/students',
    label: 'Students',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M13 7a4 4 0 11-8 0 4 4 0 018 0zM23 20v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
      </svg>
    ),
  },
  {
    to: '/class-groups',
    label: 'Class groups',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 21v-2a4 4 0 00-4-4H9a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z" />
      </svg>
    ),
  },
  {
    to: '/courses',
    label: 'Courses',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 5.5A2.5 2.5 0 016.5 3H20v16H6.5A2.5 2.5 0 014 16.5v-11zM4 16.5A2.5 2.5 0 016.5 14H20M8 7h8M8 10h6" />
      </svg>
    ),
  },
]

export function AppSidebar() {
  return (
    <aside
      id="sidebar"
      className="
        flex shrink-0 items-center justify-between gap-4 border-b border-line bg-surface px-4 py-3
        transition-colors duration-200
        md:sticky md:top-0 md:h-screen md:w-72 md:flex-col md:items-stretch md:justify-start md:border-b-0 md:border-r md:px-0 md:py-0
      "
    >
      {/* Brand */}
      <div className="flex items-center gap-3 md:border-b md:border-line md:px-6 md:py-5">
        <div
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-base font-bold text-white shadow-sm shadow-brand-600/30"
        >
          S
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold tracking-tight text-ink">School Management</p>
          <p className="truncate text-xs text-muted">Administration</p>
        </div>
      </div>

      {/* Nav links */}
      <nav
        aria-label="Main navigation"
        className="flex items-center gap-1 md:flex-col md:items-stretch md:gap-1 md:overflow-y-auto md:px-3 md:py-4"
      >
        <p className="hidden px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted/70 md:block">
          Menu
        </p>

        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150
               focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600
               ${
                 isActive
                   ? 'bg-brand-50 text-brand-700 shadow-sm'
                   : 'text-muted hover:bg-slate-100/70 hover:text-ink'
               }`
            }
          >
            {({ isActive }) => (
              <>
                {/* Active indicator bar */}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-1/2 hidden h-6 w-1 -translate-y-1/2 rounded-r-full bg-brand-600 transition-opacity md:block ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
                <span
                  className={`shrink-0 transition-colors ${
                    isActive ? 'text-brand-600' : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                >
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User footer (hidden on mobile) */}
      <div className="mt-auto hidden border-t border-line p-3 md:block">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-slate-100/70">
          <div className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
            AD
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink">Admin User</p>
            <p className="truncate text-xs text-muted">admin@school.edu</p>
          </div>
          <button
            type="button"
            aria-label="Sign out"
            className="rounded-md p-1.5 text-muted transition-colors hover:bg-slate-200/60 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>
    </aside>
  )
}