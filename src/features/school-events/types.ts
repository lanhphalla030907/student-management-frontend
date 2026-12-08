export type SchoolEventStatus = 'draft' | 'published' | 'archived'
export type SchoolEventAudience = 'all_parents' | 'class_groups'

export interface SchoolEvent {
  id: number
  title: string
  description: string | null
  location: string | null
  is_all_day: boolean
  starts_at: string | null
  ends_at: string | null
  start_date: string | null
  end_date: string | null
  timezone: string
  audience_type: SchoolEventAudience
  status: SchoolEventStatus
  published_at: string | null
  archived_at: string | null
  created_at: string
  updated_at: string
  class_groups?: { id: number; name: string; code: string }[]
}

export interface SchoolEventListResponse {
  school_events: SchoolEvent[]
  pagination: { current_page: number; last_page: number; per_page: number; total: number }
}

export interface CreateSchoolEventPayload {
  title: string
  description?: string | null
  location?: string | null
  audience_type: SchoolEventAudience
  is_all_day: boolean
  starts_at?: string
  ends_at?: string
  start_date?: string
  end_date?: string
  class_group_ids?: number[]
}