import { useMemo } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
import { EmptyState } from '../../../components/ui/Feedback'
import { Pagination } from '../../../components/ui/Pagination'
import type {
  ParentAttendanceRecord,
  ParentPagination,
} from '../types'
import {
  toParentHistoryRow,
  type ParentHistoryRow,
} from '../utils'

function getStatusVariant(
  status: ParentHistoryRow['status'],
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

interface ParentAttendanceHistoryTableProps {
  attendances: ParentAttendanceRecord[]
  pagination: ParentPagination
  onPageChange: (page: number) => void
}

export function ParentAttendanceHistoryTable({
  attendances,
  pagination,
  onPageChange,
}: ParentAttendanceHistoryTableProps) {
  const rows = useMemo(
    () => attendances.map((record) => toParentHistoryRow(record)),
    [attendances],
  )

  const columns = useMemo<TableColumn<ParentHistoryRow>[]>(
    () => [
      {
        key: 'date',
        header: 'Date',
        render: (row) => (
          <span className="whitespace-nowrap font-medium text-ink">
            {row.attendanceDate}
          </span>
        ),
      },
      {
        key: 'class_group',
        header: 'Class group',
        render: (row) =>
          row.classGroupName ? (
            <span className="flex flex-col">
              <span className="font-medium text-ink">{row.classGroupName}</span>
              {row.classGroupCode && (
                <span className="text-xs text-muted">{row.classGroupCode}</span>
              )}
            </span>
          ) : (
            <span className="text-muted">—</span>
          ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (row) => (
          <Badge className="capitalize" variant={getStatusVariant(row.status)}>
            {row.status}
          </Badge>
        ),
      },
      {
        key: 'note',
        header: 'Note',
        render: (row) => (
          <span className="block max-w-64 text-sm text-muted">
            {row.note?.trim() ? row.note : '—'}
          </span>
        ),
      },
      {
        key: 'recorded_by',
        header: 'Recorded by',
        render: (row) => (
          <span className="text-sm text-ink">
            {row.recordedByName ?? '—'}
          </span>
        ),
      },
    ],
    [],
  )

  if (attendances.length === 0) {
    return (
      <EmptyState
        title="No attendance records"
        description="No attendance records match this child and the selected filters."
      />
    )
  }

  return (
    <div>
      <DataTable
        caption="Child attendance history"
        columns={columns}
        getRowKey={(row) => row.id}
        rows={rows}
      />
      {pagination.last_page > 1 && (
        <Pagination
          currentPage={pagination.current_page}
          label="Child attendance history pagination"
          lastPage={pagination.last_page}
          onPageChange={onPageChange}
          perPage={pagination.per_page}
          total={pagination.total}
        />
      )}
    </div>
  )
}
