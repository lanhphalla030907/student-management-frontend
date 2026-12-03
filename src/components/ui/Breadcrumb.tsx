import { Link } from 'react-router'

import { ChevronRightIcon } from './icons'

export interface BreadcrumbItem {
  label: string
  to?: string
}

interface BreadcrumbProps {
  items: BreadcrumbItem[]
  className?: string
}

export function Breadcrumb({ items, className = '' }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex min-w-0 items-center gap-1.5 text-xs">
        {items.map((item, index) => {
          const isLast = index === items.length - 1

          return (
            <li
              className="flex min-w-0 items-center gap-1.5"
              key={`${item.label}-${index}`}
            >
              {index > 0 ? (
                <ChevronRightIcon className="size-3.5 shrink-0 text-muted/60" />
              ) : null}
              {item.to && !isLast ? (
                <Link
                  className="truncate text-muted transition-colors hover:text-ink focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  to={item.to}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={
                    isLast
                      ? 'truncate font-medium text-ink'
                      : 'truncate text-muted'
                  }
                >
                  {item.label}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
