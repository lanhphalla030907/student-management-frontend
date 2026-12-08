import { useEffect, useState } from 'react'
import { announcementsApi } from '../announcements-api'
import type { Announcement } from '../types'

export function AnnouncementsPage() {
  const [page, setPage] = useState(1)
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [items, setItems] = useState<Announcement[]>([])
  const [lastPage, setLastPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    announcementsApi.list(page, 10, fromDate || undefined, toDate || undefined).then((res) => {
      if (!active) return
      setItems(res.announcements)
      setLastPage(res.pagination.last_page)
      setError(null)
    }).catch((e) => {
      if (!active) return
      setError(e instanceof Error ? e.message : 'Failed to load announcements')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [page, fromDate, toDate])

  if (loading) return <div>Loading announcements...</div>
  if (error) return <div>{error}</div>
  if (items.length === 0) return <div>No announcements found.</div>

  return (
    <div>
      <h1>Announcements</h1>
      <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
      <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
      <ul>
        {items.map((a) => (
          <li key={a.id}>{a.title} — {a.status} (read: {a.read_count ?? 0})</li>
        ))}
      </ul>
      <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
      <button disabled={page >= lastPage} onClick={() => setPage((p) => p + 1)}>Next</button>
    </div>
  )
}
