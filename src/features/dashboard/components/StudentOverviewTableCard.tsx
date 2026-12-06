import { useMemo, useState } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
import { Input } from '../../../components/ui/Input'
import { Pagination } from '../../../components/ui/Pagination'
import { Select } from '../../../components/ui/Select'
import { CloseIcon, SearchIcon } from '../../../components/ui/icons'
import { StudentAvatar } from '../../students/components/StudentAvatar'
import type {
  DashboardStudentRecord,
  DashboardStudentStatus,
} from '../types'

interface StudentOverviewTableCardProps {
  students: DashboardStudentRecord[]
}

const PAGE_SIZE = 6

const statusMeta: Record<
  DashboardStudentStatus,
  { label: string; variant: 'success' | 'warning' | 'neutral' }
> = {
  active: { label: 'Active', variant: 'success' },
  watch: { label: 'Attendance watch', variant: 'warning' },
  incomplete: { label: 'Incomplete', variant: 'neutral' },
}

export function StudentOverviewTableCard({
  students,
}: StudentOverviewTableCardProps) {
  const [search, setSearch] = useState('')
  const [selectedClassGroup, setSelectedClassGroup] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState<'all' | DashboardStudentStatus>('all')
  const [page, setPage] = useState(1)
  const [inspectedStudentId, setInspectedStudentId] = useState<number | null>(null)

  const classGroupOptions = useMemo(() => {
    return Array.from(new Set(students.map((student) => student.classGroup))).sort()
  }, [students])

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase()

    return students.filter((student) => {
      if (
        selectedClassGroup !== 'all' &&
        student.classGroup !== selectedClassGroup
      ) {
        return false
      }
      if (selectedStatus !== 'all' && student.status !== selectedStatus) {
        return false
      }
      if (!query) {
        return true
      }

      return (
        student.name.toLowerCase().includes(query) ||
        student.studentCode.toLowerCase().includes(query) ||
        student.email.toLowerCase().includes(query) ||
        student.classGroup.toLowerCase().includes(query)
      )
    })
  }, [students, search, selectedClassGroup, selectedStatus])

  const total = filteredStudents.length
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const currentPage = Math.min(page, lastPage)
  const pagedStudents = filteredStudents.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )

  const inspectedStudent =
    students.find((student) => student.id === inspectedStudentId) ?? null

  const columns: TableColumn<DashboardStudentRecord>[] = [
    {
      key: 'student',
      header: 'Student',
      render: (student) => (
        <div className="flex min-w-52 items-center gap-3">
          <StudentAvatar name={student.name} photoUrl={student.photoUrl} />
          <span className="min-w-0">
            <span className="block truncate font-medium text-ink">
              {student.name}
            </span>
            <span className="mt-0.5 block truncate text-xs text-muted">
              {student.studentCode} · {student.email}
            </span>
          </span>
        </div>
      ),
    },
    {
      key: 'classGroup',
      header: 'Class group',
      render: (student) => (
        <div className="min-w-28">
          <p className="font-medium text-ink">{student.classGroup}</p>
          <p className="mt-0.5 text-xs text-muted">{student.homeroomTeacher}</p>
        </div>
      ),
    },
    {
      key: 'attendance',
      header: 'Attendance',
      render: (student) => {
        if (student.attendanceRate === null) {
          return (
            <div className="min-w-28">
              <p className="text-xs font-medium text-muted">No countable records</p>
              <p className="mt-0.5 text-[11px] text-muted">
                {student.excusedDays} excused
              </p>
            </div>
          )
        }

        const barClass =
          student.attendanceRate >= 92
            ? 'bg-success-600'
            : student.attendanceRate >= 85
              ? 'bg-brand-600'
              : 'bg-warning-600'

        return (
          <div className="min-w-32">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-ink tabular-nums">
                {student.attendanceRate.toFixed(1)}%
              </span>
              <span className="text-[11px] text-muted tabular-nums">
                {student.presentDays}P · {student.lateDays}L · {student.absentDays}A
              </span>
            </div>
            <div
              aria-hidden="true"
              className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-canvas"
            >
              <div
                className={`h-full rounded-full ${barClass}`}
                style={{ width: `${Math.min(100, student.attendanceRate)}%` }}
              />
            </div>
          </div>
        )
      },
    },
    {
      key: 'performance',
      header: 'Grade & rank',
      render: (student) => (
        <div className="min-w-28">
          {student.averageScore === null || student.classRank === null ? (
            <>
              <p className="text-xs font-medium text-muted">Pending data</p>
              <p className="mt-0.5 text-[11px] text-muted">Rank: null</p>
            </>
          ) : (
            <>
              <p className="text-xs font-semibold text-ink tabular-nums">
                {student.averageScore.toFixed(2)}% · Rank #{student.classRank}
              </p>
              <p className="mt-0.5 text-[11px] capitalize text-muted">
                {student.rankStatus} standing
              </p>
            </>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (student) => {
        const meta = statusMeta[student.status]
        return <Badge variant={meta.variant}>{meta.label}</Badge>
      },
    },
  ]

  function resetFilters(): void {
    setSearch('')
    setSelectedClassGroup('all')
    setSelectedStatus('all')
    setPage(1)
  }

  return (
    <Card className="overflow-hidden" id="student-directory">
      <div className="flex flex-col gap-4 border-b border-line p-4 sm:p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-ink">
              Student attendance &amp; academic standing
            </h2>
            <p className="mt-1 text-xs leading-5 text-muted">
              Click any student row to inspect countable attendance and ranking details.
            </p>
          </div>
          <span className="w-fit rounded-control border border-line bg-canvas px-2.5 py-1 text-xs font-medium text-muted tabular-nums">
            {total} {total === 1 ? 'student' : 'students'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <Input
              aria-label="Filter students by name, code, or email"
              className="pl-9"
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder="Search student name, code, or email…"
              type="search"
              value={search}
            />
          </div>

          <div className="md:col-span-3">
            <Select
              aria-label="Filter by class group"
              onChange={(event) => {
                setSelectedClassGroup(event.target.value)
                setPage(1)
              }}
              value={selectedClassGroup}
            >
              <option value="all">All class groups</option>
              {classGroupOptions.map((classGroup) => (
                <option key={classGroup} value={classGroup}>
                  {classGroup}
                </option>
              ))}
            </Select>
          </div>

          <div className="md:col-span-3">
            <Select
              aria-label="Filter by student status"
              onChange={(event) => {
                setSelectedStatus(
                  event.target.value as 'all' | DashboardStudentStatus,
                )
                setPage(1)
              }}
              value={selectedStatus}
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="watch">Attendance watch</option>
              <option value="incomplete">Incomplete</option>
            </Select>
          </div>
        </div>
      </div>

      {inspectedStudent ? (
        <div
          aria-label={`Details for ${inspectedStudent.name}`}
          className="border-b border-line bg-primary-soft/50 px-4 py-3.5 sm:px-5"
          role="region"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <StudentAvatar
                name={inspectedStudent.name}
                photoUrl={inspectedStudent.photoUrl}
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-ink">
                    {inspectedStudent.name}
                  </p>
                  <span className="text-xs text-muted">
                    {inspectedStudent.studentCode} · {inspectedStudent.classGroup}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-muted">
                  Attendance: {inspectedStudent.presentDays} Present,{' '}
                  {inspectedStudent.lateDays} Late (50%),{' '}
                  {inspectedStudent.absentDays} Absent,{' '}
                  {inspectedStudent.excusedDays} Excused (excluded) · Last update:{' '}
                  {inspectedStudent.lastUpdated}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant={statusMeta[inspectedStudent.status].variant}>
                {inspectedStudent.classRank === null
                  ? 'Rank: null (incomplete)'
                  : `Rank #${inspectedStudent.classRank} (${inspectedStudent.rankStatus})`}
              </Badge>
              <Button
                aria-label="Close student details"
                onClick={() => setInspectedStudentId(null)}
                size="sm"
                type="button"
                variant="ghost"
              >
                <CloseIcon className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {pagedStudents.length === 0 ? (
        <div className="p-8 text-center">
          <p className="text-sm font-medium text-ink">
            No students match the current filters
          </p>
          <p className="mt-1 text-xs text-muted">
            Try clearing the search query or switching the class group filter.
          </p>
          <Button
            className="mt-4"
            onClick={resetFilters}
            size="sm"
            type="button"
            variant="secondary"
          >
            Reset filters
          </Button>
        </div>
      ) : (
        <DataTable
          caption="Student attendance and academic standing"
          columns={columns}
          getRowKey={(student) => student.id}
          onRowClick={(student) =>
            setInspectedStudentId((current) =>
              current === student.id ? null : student.id,
            )
          }
          rowClassName={(student) =>
            student.id === inspectedStudentId ? 'bg-primary-soft/40' : ''
          }
          rows={pagedStudents}
        />
      )}

      {total > 0 ? (
        <Pagination
          currentPage={currentPage}
          label="Student table pagination"
          lastPage={lastPage}
          onPageChange={setPage}
          perPage={PAGE_SIZE}
          total={total}
        />
      ) : null}
    </Card>
  )
}
