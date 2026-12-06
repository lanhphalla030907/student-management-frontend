import type { ReactNode } from 'react'
import { StatCard } from '../../../components/ui/StatCard'
import {
  AttendanceIcon,
  ClassGroupsIcon,
  StudentsIcon,
  TeachersIcon,
} from '../../../components/ui/icons'
import type { DashboardKpiMetric } from '../types'

interface DashboardStatsGridProps {
  metrics: DashboardKpiMetric[]
}

function iconForMetric(id: string): ReactNode {
  switch (id) {
    case 'students':
      return <StudentsIcon className="size-4" />
    case 'teachers':
      return <TeachersIcon className="size-4" />
    case 'attendance':
      return <AttendanceIcon className="size-4" />
    default:
      return <ClassGroupsIcon className="size-4" />
  }
}

export function DashboardStatsGrid({ metrics }: DashboardStatsGridProps) {
  return (
    <section
      aria-label="School key performance indicators"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {metrics.map((metric) => (
        <StatCard
          detail={metric.detail}
          icon={iconForMetric(metric.id)}
          key={metric.id}
          label={metric.label}
          trend={metric.trend}
          trendTone={metric.trendTone}
          value={metric.value}
        />
      ))}
    </section>
  )
}
