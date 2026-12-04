import { useCallback, useState } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import {
  Alert,
  EmptyState,
  ErrorState,
} from '../../../components/ui/Feedback'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import { StudentHistoryTable } from './StudentHistoryTable'
import { StudentSelector } from './StudentSelector'
import { StudentStatistics } from './StudentStatistics'
import { useStudentAttendanceHistory } from '../hooks/useStudentAttendanceHistory'
import { useStudentAttendanceStatistics } from '../hooks/useStudentAttendanceStatistics'
import { isStudentDateRangeInvalid } from '../attendance-utils'
import type { Student } from '../../students/types'
import type {
  AttendanceStatus,
  StudentAttendanceFilterState,
} from '../types'

const EMPTY_FILTERS: StudentAttendanceFilterState = {
  from: '',
  to: '',
  status: '',
  classGroupId: '',
  academicYearId: '',
}

const STATUS_OPTIONS: { value: AttendanceStatus; label: string }[] = [
  { value: 'present', label: 'Present' },
  { value: 'absent', label: 'Absent' },
  { value: 'late', label: 'Late' },
  { value: 'excused', label: 'Excused' },
]

export function StudentHistoryView() {
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [filters, setFilters] =
    useState<StudentAttendanceFilterState>(EMPTY_FILTERS)

  const hasInvalidDateRange = isStudentDateRangeInvalid(filters)
  const queryEnabled = selectedStudent !== null && !hasInvalidDateRange

  const history = useStudentAttendanceHistory({
    selectedStudentId: selectedStudent?.id ?? null,
    filters,
    enabled: queryEnabled,
  })

  const statistics = useStudentAttendanceStatistics({
    selectedStudentId: selectedStudent?.id ?? null,
    filters,
    enabled: queryEnabled,
  })

  const resetPage = history.setPage

  const handleSelectStudent = useCallback(
    (student: Student) => {
      setSelectedStudent(student)
      resetPage(1)
    },
    [resetPage],
  )

  const updateFilter = useCallback(
    (key: keyof StudentAttendanceFilterState, value: string) => {
      setFilters((current) => ({ ...current, [key]: value }))
      resetPage(1)
    },
    [resetPage],
  )

  const clearFilters = useCallback(() => {
    setFilters(EMPTY_FILTERS)
    resetPage(1)
  }, [resetPage])

  const hasFilters = Boolean(filters.from || filters.to || filters.status)

  return (
    <div>
      <StudentSelector
        selectedStudent={selectedStudent}
        onSelect={handleSelectStudent}
      />

      <Card className="mb-6 p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-bold text-ink">Filters</h2>
            <p className="mt-0.5 text-xs text-muted">
              Date range applies to both statistics and history. Status applies
              to history records only.
            </p>
          </div>
          {hasFilters && (
            <Button type="button" size="sm" variant="secondary" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <FormField label="From date" htmlFor="student-history-from">
            <Input
              id="student-history-from"
              type="date"
              value={filters.from}
              onChange={(event) =>
                updateFilter('from', event.currentTarget.value)
              }
            />
          </FormField>
          <FormField label="To date" htmlFor="student-history-to">
            <Input
              id="student-history-to"
              type="date"
              value={filters.to}
              invalid={hasInvalidDateRange}
              onChange={(event) => updateFilter('to', event.currentTarget.value)}
            />
          </FormField>
          <FormField
            label="Status"
            htmlFor="student-history-status"
            helperText="History only. Statistics always include every status."
          >
            <Select
              id="student-history-status"
              value={filters.status}
              onChange={(event) =>
                updateFilter('status', event.currentTarget.value)
              }
            >
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        {hasInvalidDateRange && (
          <Alert className="mt-4" tone="warning">
            The “To” date must be on or after the “From” date.
          </Alert>
        )}
      </Card>

      <StudentStatistics
        studentName={selectedStudent?.name ?? null}
        statistics={statistics.studentStatistics}
        isLoading={statistics.isLoadingStatistics}
        error={statistics.statisticsError}
        forbidden={statistics.statisticsForbidden}
        forbiddenMessage={statistics.statisticsForbiddenMessage}
        onRetry={statistics.retry}
      />

      <Card aria-label="Student attendance history" className="overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-line/60 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h2 className="text-sm font-bold text-ink">Attendance history</h2>
            <p className="mt-0.5 text-xs text-muted">
              {selectedStudent
                ? `Records for ${selectedStudent.name}, newest first.`
                : 'Choose a student to view their attendance records.'}
            </p>
          </div>
          {history.studentHistory ? (
            <Badge variant="neutral">
              {history.studentHistory.pagination.total} records
            </Badge>
          ) : null}
        </div>

        {!selectedStudent ? (
          <EmptyState
            title="No student selected"
            description="Use the search above to pick a student, then their attendance history will appear here."
          />
        ) : hasInvalidDateRange ? (
          <EmptyState
            title="Date range needs attention"
            description="Fix the date range above to load attendance history."
          />
        ) : history.isLoadingHistory ? (
          <TableSkeleton columns={5} rows={6} />
        ) : history.historyForbidden ? (
          <div className="p-5">
            <ErrorState
              title="Attendance history access denied"
              description={
                history.historyForbiddenMessage ||
                'You do not have permission to view attendance history for this student.'
              }
              onRetry={history.retry}
            />
          </div>
        ) : history.historyError ? (
          <div className="p-5">
            <ErrorState
              title="Attendance history could not be loaded"
              description={history.historyError}
              onRetry={history.retry}
            />
          </div>
        ) : history.studentHistory ? (
          <StudentHistoryTable
            attendances={history.studentHistory.attendances}
            pagination={history.studentHistory.pagination}
            onPageChange={history.setPage}
          />
        ) : null}
      </Card>
    </div>
  )
}
