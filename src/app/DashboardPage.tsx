import { Link } from 'react-router'
import { Alert, EmptyState, ErrorState } from '../components/ui/Feedback'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { DataTable, type TableColumn } from '../components/ui/DataTable'
import { PageHeader } from '../components/ui/PageHeader'
import { StatCard } from '../components/ui/StatCard'
import { StatCardSkeleton, TableSkeleton } from '../components/ui/Skeleton'
import {
  ChevronRightIcon,
  ClassGroupsIcon,
  CoursesIcon,
  StudentsIcon,
  TeachersIcon,
} from '../components/ui/icons'
import { useClassGroups } from '../features/class-groups/hooks/useClassGroups'
import { useCourses } from '../features/courses/hooks/useCourses'
import { StudentAvatar } from '../features/students/components/StudentAvatar'
import { useStudents } from '../features/students/hooks/useStudents'
import type { Student } from '../features/students/types'
import { useTeachers } from '../features/teachers/hooks/useTeachers'

const numberFormatter = new Intl.NumberFormat()

function formatCount(value: number | undefined): string {
  return value === undefined ? '—' : numberFormatter.format(value)
}

const latestStudentColumns: TableColumn<Student>[] = [
  {
    key: 'student',
    header: 'Student',
    render: (student) => (
      <div className="flex min-w-48 items-center gap-3">
        <StudentAvatar name={student.name} photoUrl={student.photo_url} />
        <span className="min-w-0">
          <span className="block truncate font-medium text-ink">
            {student.name}
          </span>
          <span className="mt-1 block text-xs text-muted">
            Student #{student.id}
          </span>
        </span>
      </div>
    ),
  },
  {
    key: 'email',
    header: 'Email',
    render: (student) => (
      <span className="text-muted">{student.email}</span>
    ),
  },
  {
    key: 'created_by',
    header: 'Added by',
    render: (student) => (
      <span className="text-muted">
        {student.created_by.name ?? 'Unknown'}
      </span>
    ),
  },
]

const quickLinks = [
  {
    to: '/students',
    label: 'Students',
    description: 'Search the student directory',
    Icon: StudentsIcon,
  },
  {
    to: '/class-groups',
    label: 'Class groups',
    description: 'Review capacity and status',
    Icon: ClassGroupsIcon,
  },
  {
    to: '/courses',
    label: 'Courses',
    description: 'Browse the course catalog',
    Icon: CoursesIcon,
  },
  {
    to: '/teachers',
    label: 'Teachers',
    description: 'Open the staff directory',
    Icon: TeachersIcon,
  },
]

export function DashboardPage() {
  const students = useStudents({
    search: '',
    status: '',
    sortBy: 'created_at',
    sortOrder: 'desc',
    page: 1,
    perPage: 5,
  })
  const classGroups = useClassGroups({ page: 1, perPage: 1 })
  const courses = useCourses({
    search: '',
    status: '',
    page: 1,
    perPage: 1,
  })
  const teachers = useTeachers({
    search: '',
    status: '',
    page: 1,
    perPage: 1,
  })

  const metrics = [
    {
      label: 'Students',
      value: students.data?.students_count,
      detail: 'In the student directory',
      isLoading: students.isLoading,
      hasError: Boolean(students.error),
    },
    {
      label: 'Class groups',
      value: classGroups.data?.pagination.total,
      detail: 'Across the school',
      isLoading: classGroups.isLoading,
      hasError: Boolean(classGroups.error),
    },
    {
      label: 'Courses',
      value: courses.data?.course_count,
      detail: 'In the course catalog',
      isLoading: courses.isLoading,
      hasError: Boolean(courses.error),
    },
    {
      label: 'Teachers',
      value: teachers.data?.pagination.total,
      detail: 'In the staff directory',
      isLoading: teachers.isLoading,
      hasError: Boolean(teachers.error),
    },
  ]
  const hasError = metrics.some((metric) => metric.hasError)

  function retryAll(): void {
    if (students.error) {
      students.retry()
    }
    if (classGroups.error) {
      classGroups.retry()
    }
    if (courses.error) {
      courses.retry()
    }
    if (teachers.error) {
      teachers.retry()
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="School overview"
        title="Overview"
        description="A live snapshot of your school directories and academic records."
      />

      {hasError && (
        <Alert
          className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
          tone="error"
        >
          <span>Some overview metrics could not be loaded.</span>
          <Button
            className="w-full sm:w-auto"
            onClick={retryAll}
            size="sm"
            type="button"
            variant="secondary"
          >
            Retry
          </Button>
        </Alert>
      )}

      <section
        aria-label="Directory totals"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {metrics.map((metric) =>
          metric.isLoading ? (
            <StatCardSkeleton key={metric.label} />
          ) : (
            <StatCard
              detail={
                metric.hasError
                  ? 'This metric is temporarily unavailable.'
                  : metric.detail
              }
              key={metric.label}
              label={metric.label}
              value={formatCount(metric.value)}
            />
          ),
        )}
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="overflow-hidden xl:col-span-2">
          <div className="flex flex-col gap-2 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div>
              <h2 className="text-sm font-semibold text-ink">
                Latest students
              </h2>
              <p className="mt-1 text-xs leading-5 text-muted">
                The five newest student records.
              </p>
            </div>
            <Link
              className="w-fit text-sm font-medium text-primary hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              to="/students"
            >
              View all
            </Link>
          </div>

          {students.isLoading ? (
            <TableSkeleton columns={3} rows={5} />
          ) : students.error ? (
            <div className="p-5">
              <ErrorState
                description={students.error}
                onRetry={students.retry}
                title="Latest students could not be loaded"
              />
            </div>
          ) : students.data && students.data.students.length > 0 ? (
            <DataTable
              caption="Latest students"
              columns={latestStudentColumns}
              getRowKey={(student) => student.id}
              rows={students.data.students}
            />
          ) : (
            <EmptyState
              description="Student records will appear here once they are added."
              title="No students yet"
            />
          )}
        </Card>

        <Card className="p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-ink">Quick access</h2>
          <p className="mt-1 text-xs leading-5 text-muted">
            Jump directly to a directory.
          </p>
          <nav aria-label="Quick access" className="mt-4 space-y-1">
            {quickLinks.map(({ to, label, description, Icon }) => (
              <Link
                className="group flex items-center gap-3 rounded-control px-3 py-2.5 transition-colors hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                key={to}
                to={to}
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-control bg-primary-soft text-primary">
                  <Icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-ink">
                    {label}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-muted">
                    {description}
                  </span>
                </span>
                <ChevronRightIcon className="size-4 shrink-0 text-muted/70 transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </nav>
        </Card>
      </div>
    </>
  )
}
