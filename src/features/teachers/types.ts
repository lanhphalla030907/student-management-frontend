export type TeacherStatus = 'active' | 'on_leave' | 'terminated'

export interface TeacherListQuery {
  search: string
  status: TeacherStatus | ''
  page: number
  perPage: number
}

export interface CreateTeacherInput {
  user_id?: number
  employee_id: string
  first_name: string
  last_name: string
  email: string
  phone?: string
  gender?: string
  date_of_birth?: string
  address?: string
  hire_date: string
  status?: TeacherStatus
}

export type UpdateTeacherInput = {
  user_id?: number | null
  employee_id?: string
  first_name?: string
  last_name?: string
  email?: string
  phone?: string | null
  gender?: string | null
  date_of_birth?: string | null
  address?: string | null
  hire_date?: string
  status?: TeacherStatus
}

export interface TeacherUser {
  id: number
  name: string
  email: string
}

export interface Teacher {
  id: number
  user_id: number | null
  employee_id: string
  first_name: string
  last_name: string
  email: string
  phone: string | null
  gender: string | null
  date_of_birth: string | null
  address: string | null
  hire_date: string
  status: TeacherStatus
  user: TeacherUser | null
  created_at: string
  updated_at: string
}

export interface TeacherPagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface TeacherListData {
  teachers: Teacher[]
  pagination: TeacherPagination
}
