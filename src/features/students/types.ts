export type StudentStatus = 'active' | 'inactive'
export type StudentSortBy = 'name' | 'email' | 'created_at'
export type SortOrder = 'asc' | 'desc'
export type StudentGender = 'male' | 'female' | 'other'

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

export interface StudentDetail extends Student {
  student_code: string | null
  khmer_name: string | null
  phone: string | null
  gender: StudentGender | null
  date_of_birth: string | null
  place_of_birth: string | null
  nationality: string | null
  religion: string | null
  national_id_number?: string | null
  current_address: string | null
  province: string | null
  district: string | null
  commune: string | null
  village: string | null
  street_address: string | null
  previous_address: string | null
}

export interface StudentProfileFormValues {
  student_code: string
  name: string
  khmer_name: string
  gender: StudentGender | ''
  date_of_birth: string
  place_of_birth: string
  nationality: string
  religion: string
  national_id_number: string
  phone: string
  email: string
  current_address: string
  province: string
  district: string
  commune: string
  village: string
  street_address: string
  previous_address: string
}

export interface UpdateStudentProfileInput {
  student_code: string | null
  name: string
  khmer_name: string | null
  gender: StudentGender | null
  date_of_birth: string | null
  place_of_birth: string | null
  nationality: string | null
  religion: string | null
  national_id_number: string | null
  phone: string | null
  email: string
  current_address: string | null
  province: string | null
  district: string | null
  commune: string | null
  village: string | null
  street_address: string | null
  previous_address: string | null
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

