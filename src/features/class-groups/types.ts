export interface ClassGroupListQuery {
  academicYearId?: number | null
  enabled?: boolean
  page: number
  perPage: number
}

export interface ClassGroup {
  id: number
  name: string
  code: string
  capacity: number
  status: string
  created_at: string | null
  updated_at: string | null
}

export interface ClassGroupInput {
  name: string
  code: string
  capacity?: number
  status: 'active' | 'inactive'
}

export interface ClassGroupPagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface ClassGroupListResponse {
  success: true
  data: ClassGroup[]
  pagination: ClassGroupPagination
}
