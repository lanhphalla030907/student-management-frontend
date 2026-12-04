import { useMemo } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
import { EmptyState } from '../../../components/ui/Feedback'
import { Pagination } from '../../../components/ui/Pagination'
import type { AttendanceRecord } from '../types'

function getAttendanceVariant(
  status: AttendanceRecord['status'],
): 'success' | 'danger' | 'warning' | 'info' {
  switch (status) {
    case 'present':
      return 'success'
    case 'absent':
      return 'danger'
    case 'late':
      return 'warning'
    case 'excused':
      return 'info'
  }
}

interface StudentHistoryTableProps {
  attendances: AttendanceRecord[]
  pagination: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
  onPageChange: (page: number) => void
}

export function StudentHistoryTable({
  attendances,
  pagination,
  onPageChange,
}: StudentHistoryTableProps) {
  const columns = useMemo<TableColumn<AttendanceRecord>[]>(
    () => [
      {
        key: 'date',
        header: 'Date',
        render: (record) => (
          <span className="whitespace-nowrap font-medium text-ink">
            {record.attendance_date}
          </span>
        ),
      },
      {
        key: 'class_group',
        header: 'Class group',
        render: (record) =>
          record.class_group ? (
            <span className="flex flex-col">
              <span className="font-medium text-ink">
                {record.class_group.name}
              </span>
              <span className="text-xs text-muted">
                {record.class_group.code}
              </span>
            </span>
          ) : (
            <span className="text-muted">—</span>
          ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (record) => (
          <Badge
            className="capitalize"
            variant={getAttendanceVariant(record.status)}
          >
            {record.status}
          </Badge>
        ),
      },
      {
        key: 'note',
        header: 'Note',
        render: (record) => (
          <span className="block max-w-64 text-sm text-muted">
            {record.note?.trim() ? record.note : '—'}
          </span>
        ),
      },
      {
        key: 'recorded_by',
        header: 'Recorded by',
        render: (record) =>
          record.recorded_by ? (
            <span className="flex flex-col">
              <span className="font-medium text-ink">
                {record.recorded_by.name}
              </span>
              {record.recorded_by.email && (
                <span className="text-xs text-muted">
                  {record.recorded_by.email}
                </span>
              )}
            </span>
          ) : (
            <span className="text-muted">—</span>
          ),
      },
    ],
    [],
  )

  if (attendances.length === 0) {
    return (
      <EmptyState
        title="No attendance records"
        description="No attendance records match the selected student and filters."
      />
    )
  }

  return (
    <div>
      <DataTable
        caption="Student attendance history"
        columns={columns}
        rows={attendances}
        getRowKey={(record) => record.id}
      />
      {pagination.last_page > 1 && (
        <Pagination
          currentPage={pagination.current_page}
          label="Student history pagination"
          lastPage={pagination.last_page}
          onPageChange={onPageChange}
          perPage={pagination.per_page}
          total={pagination.total}
        />
      )}
    </div>
  )
}
