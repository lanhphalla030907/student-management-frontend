import { useSearchParams } from 'react-router'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
import { EmptyState, ErrorState } from '../../../components/ui/Feedback'
import { FormField } from '../../../components/ui/FormField'
import { PageHeader } from '../../../components/ui/PageHeader'
import { Select } from '../../../components/ui/Select'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import { useClassGroups } from '../hooks/useClassGroups'
import type {
  ClassGroup,
  ClassGroupListQuery,
} from '../types'

function readPositiveInteger(value: string | null, fallback: number): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

function formatDate(value: string | null): string {
  if (!value) {
    return '—'
  }

  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date)
}

const classGroupColumns: TableColumn<ClassGroup>[] = [
  {
    key: 'name',
    header: 'Class group',
    render: (classGroup) => (
      <div>
        <p className="font-semibold text-ink">{classGroup.name}</p>
        <p className="mt-1 text-xs text-muted">Group #{classGroup.id}</p>
      </div>
    ),
  },
  {
    key: 'code',
    header: 'Code',
    render: (classGroup) => (
      <span className="font-medium text-muted">{classGroup.code}</span>
    ),
  },
  {
    key: 'capacity',
    header: 'Capacity',
    render: (classGroup) => (
      <span className="text-muted">{classGroup.capacity} students</span>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    render: (classGroup) => (
      <Badge
        variant={
          classGroup.status === 'active'
            ? 'success'
            : classGroup.status === 'inactive'
              ? 'neutral'
              : 'info'
        }
      >
        {classGroup.status}
      </Badge>
    ),
  },
  {
    key: 'created_at',
    header: 'Created',
    className: 'whitespace-nowrap text-muted',
    render: (classGroup) => formatDate(classGroup.created_at),
  },
  {
    key: 'updated_at',
    header: 'Last updated',
    className: 'whitespace-nowrap text-muted',
    render: (classGroup) => formatDate(classGroup.updated_at),
  },
]

export function ClassGroupsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = readPositiveInteger(searchParams.get('page'), 1)
  const perPage = readPositiveInteger(searchParams.get('per_page'), 10)
  const query: ClassGroupListQuery = { page, perPage }
  const { data, error, isLoading, retry } = useClassGroups(query)
  const pagination = data?.pagination
  const firstItem =
    pagination && pagination.total > 0
      ? (pagination.current_page - 1) * pagination.per_page + 1
      : 0
  const lastItem = pagination
    ? Math.min(
        pagination.current_page * pagination.per_page,
        pagination.total,
      )
    : 0

  function updateQuery(updates: Record<string, string>): void {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(updates)) {
      if (value) {
        next.set(key, value)
      } else {
        next.delete(key)
      }
    }
    if (!Object.hasOwn(updates, 'page')) {
      next.delete('page')
    }
    setSearchParams(next)
  }

  return (
    <>
      <PageHeader
        eyebrow="Directory"
        title="Class groups"
        description="Review class group capacity, status, and record details."
      />

      <Card className="mb-6 flex flex-col gap-4 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
        <div>
          <p className="text-sm font-semibold text-ink">Class groups</p>
          <p className="mt-1 text-sm text-muted">
            {data
              ? `${data.pagination.total} groups in total`
              : 'Browse the school’s class groups.'}
          </p>
        </div>
        <div className="w-full sm:max-w-44">
          <FormField label="Per page" htmlFor="class-groups-per-page">
            <Select
              id="class-groups-per-page"
              value={String(perPage)}
              onChange={(event) =>
                updateQuery({ per_page: event.currentTarget.value })
              }
            >
              {[10, 25, 50, 100].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
      </Card>

      <Card className="overflow-hidden">
        {isLoading ? (
          <TableSkeleton columns={6} rows={5} />
        ) : error ? (
          <div className="p-5">
            <ErrorState
              title="Class groups could not be loaded"
              description={error}
              onRetry={retry}
            />
          </div>
        ) : data?.data.length === 0 ? (
          <EmptyState
            title="No class groups found"
            description="There are no class groups to display yet."
          />
        ) : data ? (
          <>
            <DataTable
              caption="Class groups"
              columns={classGroupColumns}
              rows={data.data}
              getRowKey={(classGroup) => classGroup.id}
            />
            {pagination && (
              <div className="flex flex-col gap-3 border-t border-line/50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <p className="text-sm text-muted">
                  Showing {firstItem}–{lastItem} of {pagination.total}
                </p>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <Button
                    disabled={pagination.current_page <= 1}
                    size="sm"
                    type="button"
                    variant="secondary"
                    onClick={() =>
                      updateQuery({
                        page: String(pagination.current_page - 1),
                      })
                    }
                  >
                    Previous
                  </Button>
                  <span
                    aria-live="polite"
                    className="whitespace-nowrap text-sm text-muted"
                  >
                    Page {pagination.current_page} of {pagination.last_page}
                  </span>
                  <Button
                    disabled={
                      pagination.current_page >= pagination.last_page
                    }
                    size="sm"
                    type="button"
                    variant="secondary"
                    onClick={() =>
                      updateQuery({
                        page: String(pagination.current_page + 1),
                      })
                    }
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        ) : null}
      </Card>
    </>
  )
}
