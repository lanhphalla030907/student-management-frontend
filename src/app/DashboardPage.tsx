import { useState } from 'react'
import { PageHeader } from '../components/ui/PageHeader'
import { Select } from '../components/ui/Select'
import { AttendanceOverviewCard } from '../features/dashboard/components/AttendanceOverviewCard'
import { DashboardStatsGrid } from '../features/dashboard/components/DashboardStatsGrid'
import { RecentActivitiesCard } from '../features/dashboard/components/RecentActivitiesCard'
import { StudentOverviewTableCard } from '../features/dashboard/components/StudentOverviewTableCard'
import {
  DASHBOARD_DATASETS,
  DASHBOARD_PERIODS,
} from '../features/dashboard/mock-data'
import type { DashboardPeriodId } from '../features/dashboard/types'

export function DashboardPage() {
  const [periodId, setPeriodId] = useState<DashboardPeriodId>('term-1')
  const dataset = DASHBOARD_DATASETS[periodId]

  return (
    <div className="space-y-6">
      <PageHeader
        actions={
          <div className="flex flex-col gap-1 sm:items-end">
            <Select
              aria-label="Select academic period"
              className="w-full sm:w-56"
              onChange={(event) =>
                setPeriodId(event.target.value as DashboardPeriodId)
              }
              value={periodId}
            >
              {DASHBOARD_PERIODS.map((period) => (
                <option key={period.id} value={period.id}>
                  {period.label}
                </option>
              ))}
            </Select>
            <span className="text-xs text-muted">{dataset.period.dateRange}</span>
          </div>
        }
        description="Monitor student enrollment, weighted attendance health, recent campus activity, and academic standing."
        eyebrow="Admin workspace"
        title="Admin Dashboard"
      />

      <DashboardStatsGrid metrics={dataset.kpis} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <AttendanceOverviewCard
          classSummaries={dataset.classAttendance}
          dailyPoints={dataset.dailyAttendance}
          periodLabel={dataset.period.label}
          totals={dataset.attendanceTotals}
        />

        <RecentActivitiesCard activities={dataset.recentActivities} />
      </div>

      <StudentOverviewTableCard students={dataset.students} />
    </div>
  )
}
