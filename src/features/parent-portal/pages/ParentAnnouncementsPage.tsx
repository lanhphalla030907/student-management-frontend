import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { announcementsApi } from '../../announcements/announcements-api'
import type { Announcement } from '../../announcements/types'

export function ParentAnnouncementsPage() {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [items, setItems] = useState<Announcement[]>([])
  const [lastPage, setLastPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = () => {
    setLoading(true)
    announcementsApi.parentList(page, 10).then((res) => {
      setItems(res.announcements)
      setLastPage(res.pagination.last_page)
      setError(null)
    }).catch((e) => setError(e instanceof Error ? e.message : 'Failed to load announcements'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [page])

  const markRead = async (id: number) => {
    try {
      await announcementsApi.markRead(id)
      setItems((prev) => prev.map((a) => (a.id === id ? { ...a, is_read: true } : a)))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to mark as read')
    }
  }

  if (loading) return <div>Loading announcements...</div>
  if (error) return <div>{error}</div>
  if (items.length === 0) return <div>No announcements found.</div>

  return (
    <div>
      <h1>Announcements</h1>
      <ul>
        {items.map((a) => (
          <li key={a.id}>
            <button onClick={() => navigate(`/parent/announcements/${a.id}`)}>{a.title}</button>
            <span>{a.is_read ? 'Read' : 'Unread'}</span>
            {!a.is_read && <button onClick={() => markRead(a.id)}>Mark as read</button>}
          </li>
        ))}
      </ul>
      <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
      <button disabled={page >= lastPage} onClick={() => setPage((p) => p + 1)}>Next</button>
    </div>
  )
}

export function ParentAnnouncementDetailPage() {
  const { id } = useParams()
  const [item, setItem] = useState<Announcement | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    announcementsApi.parentGet(Number(id)).then((res) => {
      setItem(res)
      setError(null)
    }).catch((e) => setError(e instanceof Error ? e.message : 'Failed to load announcement'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div>Loading announcement...</div>
  if (error) return <div>{error}</div>
  if (!item) return <div>Announcement not found.</div>

  return (
    <div>
      <h1>{item.title}</h1>
      <p>{item.body}</p>
      <p>Published: {item.published_at}</p>
      <p>Status: {item.is_read ? 'Read' : 'Unread'}</p>
    </div>
  )
}
