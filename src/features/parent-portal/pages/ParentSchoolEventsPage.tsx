import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { schoolEventsApi } from '../../school-events/school-events-api'
import type { SchoolEvent } from '../../school-events/types'

export function ParentSchoolEventsPage() {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [items, setItems] = useState<SchoolEvent[]>([])
  const [lastPage, setLastPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    schoolEventsApi.parentList(page, 10).then((res) => {
      if (!active) return
      setItems(res.school_events)
      setLastPage(res.pagination.last_page)
      setError(null)
    }).catch((e) => {
      if (!active) return
      setError(e instanceof Error ? e.message : 'Failed to load school events')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [page])

  if (loading) return <div>Loading school events...</div>
  if (error) return <div>{error}</div>
  if (items.length === 0) return <div>No school events found.</div>

  return (
    <div>
      <h1>School Events</h1>
      <ul>
        {items.map((e) => (
          <li key={e.id}>
            <button onClick={() => navigate(`/parent/school-events/${e.id}`)}>{e.title}</button>
          </li>
        ))}
      </ul>
      <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
      <button disabled={page >= lastPage} onClick={() => setPage((p) => p + 1)}>Next</button>
    </div>
  )
}

export function ParentSchoolEventDetailPage() {
  const { id } = useParams()
  const [item, setItem] = useState<SchoolEvent | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    schoolEventsApi.parentGet(Number(id)).then((res) => {
      setItem(res)
      setError(null)
    }).catch((e) => setError(e instanceof Error ? e.message : 'Failed to load school event'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div>Loading school event...</div>
  if (error) return <div>{error}</div>
  if (!item) return <div>School event not found.</div>

  return (
    <div>
      <h1>{item.title}</h1>
      <p>{item.description}</p>
      <p>Location: {item.location}</p>
      <p>Start: {item.starts_at ?? item.start_date}</p>
      <p>End: {item.ends_at ?? item.end_date}</p>
    </div>
  )
}
