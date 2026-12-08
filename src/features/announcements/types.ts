export type AnnouncementStatus = 'draft' | 'published' | 'archived'
export type AnnouncementAudience = 'all_parents' | 'class_groups'

export interface Announcement {
  id: number
  title: string
  body: string
  audience_type: AnnouncementAudience
  status: AnnouncementStatus
  published_at: string | null
  archived_at: string | null
  created_at: string
  updated_at: string
  class_groups?: { id: number; name: string; code: string }[]
  is_read?: boolean
  read_at?: string | null
  eligible_parent_count?: number
  read_count?: number
  unread_count?: number
}

export interface AnnouncementListResponse {
  announcements: Announcement[]
  pagination: { current_page: number; last_page: number; per_page: number; total: number }
}

export interface CreateAnnouncementPayload {
  title: string
  body: string
  audience_type: AnnouncementAudience
  class_group_ids?: number[]
}