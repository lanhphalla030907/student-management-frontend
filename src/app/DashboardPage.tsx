import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { DataTable, type TableColumn } from '../components/ui/DataTable'
import { PageHeader } from '../components/ui/PageHeader'
import { StatCard } from '../components/ui/StatCard'

interface ActivityRow {
  id: string
  item: string
  detail: string
  category: string
  status: string
  variant: 'success' | 'warning' | 'info'
  updated: string
}

const activities: ActivityRow[] = [
  {
    id: 'activity-1',
    item: 'New student enrollment',
    detail: 'Amelia Johnson · Grade 4',
    category: 'Admissions',
    status: 'Needs review',
    variant: 'warning',
    updated: '10 min ago',
  },
  {
    id: 'activity-2',
    item: 'Attendance submitted',
    detail: 'Grade 7 · Section A',
    category: 'Attendance',
    status: 'Complete',
    variant: 'success',
    updated: '32 min ago',
  },
  {
    id: 'activity-3',
    item: 'Fee payment recorded',
    detail: 'Oliver Chen · Term 2',
    category: 'Finance',
    status: 'Complete',
    variant: 'success',
    updated: '1 hr ago',
  },
  {
    id: 'activity-4',
    item: 'Timetable updated',
    detail: 'Science · Room 204',
    category: 'Academic',
    status: 'Published',
    variant: 'info',
    updated: '2 hrs ago',
  },
]

const activityColumns: TableColumn<ActivityRow>[] = [
  {
    key: 'activity',
    header: 'Activity',
    render: (row) => (
      <div>
        <p className="font-semibold text-ink">{row.item}</p>
        <p className="mt-1 text-xs text-muted">{row.detail}</p>
      </div>
    ),
  },
  {
    key: 'category',
    header: 'Area',
    render: (row) => <span className="text-muted">{row.category}</span>,
  },
  {
    key: 'status',
    header: 'Status',
    render: (row) => <Badge variant={row.variant}>{row.status}</Badge>,
  },
  {
    key: 'updated',
    header: 'Updated',
    className: 'whitespace-nowrap text-muted',
    render: (row) => row.updated,
  },
]

export function DashboardPage() {
  return (
    <>
      <PageHeader
        eyebrow="School overview"
        title="Good morning"
        description="A quick look at what is happening across your school."
        actions={<Badge variant="info">Sample dashboard data</Badge>}
      />

      <section
        aria-label="School metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Enrolled students"
          value="1,284"
          detail="Across 42 active class groups"
          trend="+3.2% this term"
        />
        <StatCard
          label="Today's attendance"
          value="96.4%"
          detail="1,238 of 1,284 students present"
          trend="On track"
        />
        <StatCard
          label="Teaching staff"
          value="86"
          detail="Across primary and secondary"
        />
        <StatCard
          label="Fees collected"
          value="$84,250"
          detail="For the current academic term"
          trend="72% of target"
        />
      </section>

      <Card className="mt-7 overflow-hidden">
        <div className="flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="font-bold text-ink">Recent activity</h2>
            <p className="mt-1 text-sm text-muted">
              A sample of updates from across the school.
            </p>
          </div>
          <Badge variant="neutral">Preview</Badge>
        </div>
        <DataTable
          caption="Recent school activity"
          columns={activityColumns}
          rows={activities}
          getRowKey={(row) => row.id}
        />
      </Card>
    </>
  )
}
