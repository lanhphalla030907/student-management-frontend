import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { schoolEventsApi } from '../school-events-api'
import type { SchoolEvent } from '../types'
import { Alert } from '../../../components/ui/Feedback'
import { Button } from '../../../components/ui/Button'

export function SchoolEventDetailPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [item, setItem] = useState<SchoolEvent | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState('')
  const [saving, setSaving] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)

  const eventId = id ? Number(id) : NaN
  const isValidId = !Number.isNaN(eventId) && eventId > 0

  const load = () => {
    if (!isValidId) {
      setError('Invalid event ID.')
      setLoading(false)
      return
    }
    setLoading(true)
    schoolEventsApi.get(eventId).then((res) => {
      setItem(res)
      setTitle(res.title)
      setError(null)
    }).catch((e) => setError(e instanceof Error ? e.message : 'Failed to load school event'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [eventId, isValidId])

  const save = async () => {
    if (!isValidId || !item) return
    setSaving(true)
    try {
      const updated = await schoolEventsApi.update(eventId, { title })
      setItem(updated)
      setEditing(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update school event')
    } finally {
      setSaving(false)
    }
  }

  const publish = async () => {
    if (!isValidId || !confirm('Publish this event?')) return
    setActionLoading(true)
    try {
      const updated = await schoolEventsApi.publish(eventId)
      setItem(updated)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to publish')
    } finally {
      setActionLoading(false)
    }
  }

  const archive = async () => {
    if (!isValidId || !confirm('Archive this event?')) return
    setActionLoading(true)
    try {
      const updated = await schoolEventsApi.archive(eventId)
      setItem(updated)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to archive')
    } finally {
      setActionLoading(false)
    }
  }

  const deleteEvent = async () => {
    if (!isValidId || !confirm('Delete this school event?')) return
    setActionLoading(true)
    try {
      await schoolEventsApi.remove(eventId)
      navigate('/school-events')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete school event')
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) return <div className="p-6 text-slate-500">Loading school event…</div>
  if (!isValidId) {
    return (
      <Alert tone="error" className="p-6">
        Invalid event ID. The event may not exist or the link is incorrect.
        <Button className="mt-3" variant="secondary" onClick={() => navigate('/school-events')}>
          Back to Events
        </Button>
      </Alert>
    )
  }
  if (error) return (
    <Alert tone="error" className="p-6">
      {error}
      <Button className="mt-3" variant="secondary" onClick={load}>Retry</Button>
    </Alert>
  )
  if (!item) return (
    <Alert tone="warning" className="p-6">
      School event not found.
      <Button className="mt-3" variant="secondary" onClick={() => navigate('/school-events')}>
        Back to Events
      </Button>
    </Alert>
  )

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={() => navigate('/school-events')}
          className="text-sm text-brand-600 hover:text-brand-700 underline"
        >
          ← Back to Events
        </button>
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-500">ID: {item.id}</span>
        </div>
      </div>

      {editing ? (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2"
              disabled={saving}
            />
          </div>
          <div className="flex gap-2">
            <Button disabled={saving} onClick={save}>
              {saving ? 'Saving…' : 'Save'}
            </Button>
            <Button variant="secondary" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold text-slate-900">{item.title}</h1>
              <p className="mt-1 text-sm text-slate-500">
                Status:{' '}
                <span className="capitalize font-medium">{item.status}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button onClick={() => setEditing(true)}>Edit</Button>
              {item.status === 'draft' && (
                <Button disabled={actionLoading} onClick={publish}>
                  {actionLoading ? 'Publishing…' : 'Publish'}
                </Button>
              )}
              {item.status === 'published' && (
                <Button disabled={actionLoading} variant="secondary" onClick={archive}>
                  {actionLoading ? 'Archiving…' : 'Archive'}
                </Button>
              )}
              <Button disabled={actionLoading} variant="danger" onClick={deleteEvent}>
                {actionLoading ? 'Deleting…' : 'Delete'}
              </Button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-slate-500">Description</p>
              <p className="mt-1 text-slate-900">{item.description ?? '—'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Location</p>
              <p className="mt-1 text-slate-900">{item.location ?? '—'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Audience</p>
              <p className="mt-1 text-slate-900">
                {item.audience_type === 'all_parents' ? 'All Parents' : 'Specific Class Groups'}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-500">All-day Event</p>
              <p className="mt-1 text-slate-900">{item.is_all_day ? 'Yes' : 'No'}</p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-sm text-slate-500">Start</p>
              <p className="mt-1 text-slate-900">{item.starts_at ?? item.start_date ?? '—'}</p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-sm text-slate-500">End</p>
              <p className="mt-1 text-slate-900">{item.ends_at ?? item.end_date ?? '—'}</p>
            </div>
            {item.class_groups && item.class_groups.length > 0 && (
              <div className="sm:col-span-2">
                <p className="text-sm text-slate-500">Class Groups</p>
                <div className="mt-1 flex flex-wrap gap-2">
                  {item.class_groups.map((cg) => (
                    <span
                      key={cg.id}
                      className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700"
                    >
                      {cg.name} ({cg.code})
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div>
              <p className="text-sm text-slate-500">Created</p>
              <p className="mt-1 text-slate-900">{item.created_at}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Updated</p>
              <p className="mt-1 text-slate-900">{item.updated_at}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}