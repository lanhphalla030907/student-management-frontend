import { apiRequest } from '../../lib/api-client'
import type { Announcement, AnnouncementListResponse, CreateAnnouncementPayload } from './types'

export const announcementsApi = {
  list: (page = 1, perPage = 10, fromDate?: string, toDate?: string) => {
    const params = new URLSearchParams({ page: String(page), per_page: String(perPage) })
    if (fromDate) params.set('from_date', fromDate)
    if (toDate) params.set('to_date', toDate)
    return apiRequest<AnnouncementListResponse>(`/announcements?${params.toString()}`)
  },
  get: (id: number) => apiRequest<Announcement>(`/announcements/${id}`),
  create: (payload: CreateAnnouncementPayload) => apiRequest<Announcement>('/announcements', { method: 'POST', body: payload }),
  update: (id: number, payload: Partial<CreateAnnouncementPayload>) => apiRequest<Announcement>(`/announcements/${id}`, { method: 'PATCH', body: payload }),
  remove: (id: number) => apiRequest<void>(`/announcements/${id}`, { method: 'DELETE' }),
  publish: (id: number) => apiRequest<Announcement>(`/announcements/${id}/publish`, { method: 'POST', body: {} }),
  archive: (id: number) => apiRequest<Announcement>(`/announcements/${id}/archive`, { method: 'POST', body: {} }),
  parentList: (page = 1, perPage = 10) =>
    apiRequest<AnnouncementListResponse>(`/parent/announcements?page=${page}&per_page=${perPage}`),
  parentGet: (id: number) => apiRequest<Announcement>(`/parent/announcements/${id}`),
  markRead: (id: number) => apiRequest<Announcement>(`/parent/announcements/${id}/read`, { method: 'POST', body: {} }),
}