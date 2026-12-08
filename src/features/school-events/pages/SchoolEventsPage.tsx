import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { schoolEventsApi } from '../school-events-api'
import type { SchoolEvent, SchoolEventStatus } from '../types'
import { SchoolEventForm } from '../components/SchoolEventForm'
import { Alert, EmptyState, ErrorState, LoadingState } from '../../../components/ui/Feedback'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Badge } from '../../../components/ui/Badge'
import { PageHeader } from '../../../components/ui/PageHeader'
import { StatCard } from '../../../components/ui/StatCard'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
import { Pagination } from '../../../components/ui/Pagination'
import { PlusIcon } from '../../../components/ui/icons'

export function SchoolEventsPage() {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [items, setItems] = useState<SchoolEvent[]>([])
  const [lastPage, setLastPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const load = () => {
    setLoading(true)
    schoolEventsApi.list(page, 10)
      .then((res) => {
        setItems(res.school_events)
        setLastPage(res.pagination.last_page)
        setTotal(res.pagination.total)
        setError(null)
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load school events'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [page])

  function handleCreate(): void {
    setShowCreate(true)
    setSuccessMessage(null)
  }

  function handleCancelCreate(): void {
    setShowCreate(false)
  }

  function handleSaved(message: string): void {
    setSuccessMessage(message)
    setShowCreate(false)
    load()
  }

  function dismissSuccess(): void {
    setSuccessMessage(null)
  }

  const totals = {
    total: total,
    draft: items.filter((e) => e.status === 'draft').length,
    published: items.filter((e) => e.status === 'published').length,
    archived: items.filter((e) => e.status === 'archived').length,
  }

  const statusVariants: Record<SchoolEventStatus, 'neutral' | 'info' | 'success' | 'warning' | 'danger'> = {
    draft: 'neutral',
    published: 'success',
    archived: 'warning',
  }

  const columns: TableColumn<SchoolEvent>[] = [
    {
      key: 'title',
      header: 'Event',
      render: (event) => (
        <div>
          <p className="font-semibold text-ink">{event.title}</p>
          <p className="mt-1 text-xs text-muted">{event.audience_type === 'all_parents' ? 'All Parents' : 'Specific Class Groups'}</p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date & Time',
      render: (event) => (
        <div className="text-sm text-ink">
          {event.is_all_day ? (
            <>
              <p>{event.start_date} – {event.end_date}</p>
              <p className="text-xs text-muted mt-0.5">All day</p>
            </>
          ) : (
            <>
              <p>{event.start_date}</p>
              <p className="text-xs text-muted mt-0.5">{event.starts_at} – {event.ends_at}</p>
            </>
          )}
        </div>
      ),
    },
    {
      key: 'location',
      header: 'Location',
      render: (event) => <span className="text-sm text-ink">{event.location ?? '—'}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (event) => (
        <Badge variant={statusVariants[event.status] ?? 'neutral'}>
          {event.status.toUpperCase()}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right',
      render: (event) => (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => navigate(`/school-events/${event.id}`)}
        >
          View Details
        </Button>
      ),
    },
  ]

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <PageHeader
        actions={
          <Button onClick={handleCreate}>
            <PlusIcon className="size-4 mr-2" aria-hidden="true" />
            Create Event
          </Button>
        }
        eyebrow="Communications"
        title="School Events"
        description="Manage school activities and important events."
      />

      {successMessage && (
        <Alert className="flex items-center justify-between gap-3" tone="success">
          <span>{successMessage}</span>
          <button
            aria-label="Dismiss notification"
            className="shrink-0 rounded-control p-1 text-success-700 transition-colors hover:bg-success-100"
            type="button"
            onClick={dismissSuccess}
          >
            <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </Alert>
      )}

      {/* Summary Stats */}
      <section aria-label="Event summary" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Events" value={String(totals.total)} detail="All events across statuses" />
        <StatCard label="Draft" value={String(totals.draft)} detail="Not yet published" />
        <StatCard label="Published" value={String(totals.published)} detail="Visible to parents" />
        <StatCard label="Archived" value={String(totals.archived)} detail="Historical events" />
      </section>

      {showCreate && (
        <Card className="p-5 border-brand-200 bg-brand-50/30">
          <SchoolEventForm onCancel={handleCancelCreate} onSaved={handleSaved} />
        </Card>
      )}

      {/* Data Table */}
      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-12"><LoadingState label="Loading school events…" /></div>
        ) : error ? (
          <div className="p-8">
            <ErrorState title="Could not load events" description={error} onRetry={load} />
          </div>
        ) : items.length === 0 ? (
          <div className="p-12">
            <EmptyState
              title="No events yet"
              description="Create your first school event to keep parents informed."
              action={
                <Button onClick={handleCreate}>
                  <PlusIcon className="size-4 mr-2" aria-hidden="true" />
                  Create Event
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <DataTable
              caption="School Events"
              columns={columns}
              rows={items}
              getRowKey={(event) => event.id}
            />
            {lastPage > 1 && (
              <div className="border-t border-line">
                <Pagination
                  currentPage={page}
                  lastPage={lastPage}
                  perPage={10}
                  total={total}
                  onPageChange={setPage}
                  label="School events pagination"
                />
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  )
}