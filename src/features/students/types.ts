export type StudentStatus = 'active' | 'inactive'
export type StudentSortBy = 'name' | 'email' | 'created_at'
export type SortOrder = 'asc' | 'desc'

export interface StudentListQuery {
  search: string
  status: StudentStatus | ''
  sortBy: StudentSortBy
  sortOrder: SortOrder
  page: number
  perPage: number
}

export interface Student {
  id: number
  name: string
  email: string
  photo_url: string | null
  created_by: {
    id: number | null
    name: string | null
  }
}

export interface StudentPagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface StudentListData {
  students_count: number
  students: Student[]
  pagination: StudentPagination
}

