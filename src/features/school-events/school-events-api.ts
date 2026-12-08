import { apiRequest } from '../../lib/api-client'
import type { SchoolEvent, SchoolEventListResponse, CreateSchoolEventPayload } from './types'

export const schoolEventsApi = {
  list: (page = 1, perPage = 10) =>
    apiRequest<SchoolEventListResponse>(`/school-events?page=${page}&per_page=${perPage}`),
  get: (id: number) => apiRequest<SchoolEvent>(`/school-events/${id}`),
  create: (payload: CreateSchoolEventPayload) => apiRequest<SchoolEvent>('/school-events', { method: 'POST', body: payload }),
  update: (id: number, payload: Partial<CreateSchoolEventPayload>) => apiRequest<SchoolEvent>(`/school-events/${id}`, { method: 'PATCH', body: payload }),
  remove: (id: number) => apiRequest<void>(`/school-events/${id}`, { method: 'DELETE' }),
  publish: (id: number) => apiRequest<SchoolEvent>(`/school-events/${id}/publish`, { method: 'POST', body: {} }),
  archive: (id: number) => apiRequest<SchoolEvent>(`/school-events/${id}/archive`, { method: 'POST', body: {} }),
  parentList: (page = 1, perPage = 10) =>
    apiRequest<SchoolEventListResponse>(`/parent/school-events?page=${page}&per_page=${perPage}`),
  parentGet: (id: number) => apiRequest<SchoolEvent>(`/parent/school-events/${id}`),
}