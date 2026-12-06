import { useState } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import {
  AwardIcon,
  CheckCircleIcon,
  ClockIcon,
  FinancialIcon,
} from '../../../components/ui/icons'
import type { ActivityCategory, RecentActivityItem } from '../types'

interface RecentActivitiesCardProps {
  activities: RecentActivityItem[]
}

type CategoryFilter = 'all' | ActivityCategory

const filterTabs: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'grades', label: 'Grades' },
  { id: 'enrollment', label: 'Enrollment' },
  { id: 'finance', label: 'Finance' },
]

function categoryIcon(category: ActivityCategory) {
  switch (category) {
    case 'attendance':
      return <ClockIcon className="size-4 text-primary" />
    case 'grades':
      return <AwardIcon className="size-4 text-success-700" />
    case 'enrollment':
      return <CheckCircleIcon className="size-4 text-primary" />
    case 'finance':
      return <FinancialIcon className="size-4 text-muted" />
  }
}

export function RecentActivitiesCard({
  activities,
}: RecentActivitiesCardProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all')

  const visibleActivities =
    activeCategory === 'all'
      ? activities
      : activities.filter((item) => item.category === activeCategory)

  return (
    <Card className="flex flex-col overflow-hidden">
      <div className="border-b border-line p-4 sm:p-5">
        <h2 className="text-sm font-semibold text-ink">Recent activities</h2>
        <p className="mt-1 text-xs leading-5 text-muted">
          Latest attendance submissions, ranking updates, and office logs.
        </p>

        <div
          aria-label="Filter recent activities"
          className="mt-3 flex flex-wrap gap-1.5"
          role="group"
        >
          {filterTabs.map((tab) => {
            const isSelected = activeCategory === tab.id
            return (
              <button
                aria-pressed={isSelected}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  isSelected
                    ? 'border-brand-100 bg-primary-soft text-primary'
                    : 'border-line bg-surface text-muted hover:bg-canvas hover:text-ink'
                }`}
                key={tab.id}
                onClick={() => setActiveCategory(tab.id)}
                type="button"
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex-1 divide-y divide-line">
        {visibleActivities.length === 0 ? (
          <p className="p-5 text-xs text-muted">
            No recent activity recorded in this category for the selected period.
          </p>
        ) : (
          visibleActivities.map((item) => (
            <article
              className="flex gap-3 p-4 transition-colors hover:bg-canvas/50"
              key={item.id}
            >
              <span
                aria-hidden="true"
                className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-control border border-line bg-canvas"
              >
                {categoryIcon(item.category)}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="text-xs font-semibold leading-5 text-ink">
                    {item.title}
                  </h3>
                  <Badge dot={false} variant={item.statusTone}>
                    {item.statusLabel}
                  </Badge>
                </div>

                <p className="mt-1 text-xs leading-5 text-muted">
                  {item.description}
                </p>

                <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted">
                  <span className="truncate font-medium text-ink/80">
                    {item.actor}
                  </span>
                  <span className="shrink-0 tabular-nums">
                    {item.relativeTime} · {item.timestamp}
                  </span>
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </Card>
  )
}
