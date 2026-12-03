export type CourseStatus = 'active' | 'inactive'

export interface CourseListQuery {
  search: string
  status: CourseStatus | ''
  page: number
  perPage: number
}

export interface Course {
  id: number
  title: string
  code: string
  description: string | null
  credits: number | null
}

export interface CourseInput {
  title: string
  code: string
  description: string | null
  credits?: number
}

export interface CoursePagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface CourseListData {
  course_count: number
  course: Course[]
  pagination: CoursePagination
}
