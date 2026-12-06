export interface CourseOfferingsListQuery {
  academicYearId?: number | null
  enabled?: boolean
  page: number
  perPage: number
}

export interface CourseOfferingRelatedCourse {
  id: number | null
  title: string | null
  code: string | null
}

export interface CourseOfferingClassGroup {
  id: number | null
  name: string | null
  code: string | null
}

export interface CourseOfferingTeacher {
  id: number
  employee_id: string | null
  first_name: string | null
  last_name: string | null
  email: string | null
  status: string | null
}

export type CourseOfferingStatus = 'active' | 'inactive'

export interface CourseOfferingInput {
  course_id: number
  class_group_id: number
  academic_year_id?: number
  academic_term_id?: number
  academic_year: string
  term?: string | null
  status?: CourseOfferingStatus
}

export interface AssignCourseOfferingTeacherInput {
  teacher_id: number
}

export interface CourseOffering {
  id: number
  academic_year_id: number | null
  academic_term_id: number | null
  teacher_id: number | null
  academic_year: string
  term: string | null
  status: string
  course: CourseOfferingRelatedCourse
  class_group: CourseOfferingClassGroup
  teacher: CourseOfferingTeacher | null
  created_at: string | null
  updated_at: string | null
}

export interface CourseOfferingsPagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface CourseOfferingsResponse {
  success: true
  data: CourseOffering[]
  pagination: CourseOfferingsPagination
}
