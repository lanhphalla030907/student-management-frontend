export type EnrollmentStatus = 'enrolled' | 'dropped' | 'completed'

export interface EnrollmentListQuery {
  courseOfferingId: number | null
  status: EnrollmentStatus | ''
  page: number
  perPage: number
}

export interface CreateEnrollmentInput {
  student_id: number
  course_offering_id: number
  status?: EnrollmentStatus
  enrolled_at?: string
}

export interface UpdateEnrollmentInput {
  student_id?: number
  course_offering_id?: number
  status?: EnrollmentStatus
}

export interface EnrollmentStudent {
  id: number | null
  name: string | null
  email: string | null
}

export interface EnrollmentCourse {
  id: number | null
  title: string | null
  code: string | null
}

export interface EnrollmentClassGroup {
  id: number | null
  name: string | null
  code: string | null
}

export interface EnrollmentCourseOffering {
  id: number | null
  academic_year: string | null
  term: string | null
  course: EnrollmentCourse
  class_group: EnrollmentClassGroup
}

export interface Enrollment {
  id: number
  student: EnrollmentStudent
  course_offering: EnrollmentCourseOffering
  enrolled_at: string | null
  status: EnrollmentStatus
  created_at: string | null
  updated_at: string | null
}

export interface EnrollmentPagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface EnrollmentListResponse {
  success: true
  data: Enrollment[]
  pagination: EnrollmentPagination
}

export interface CourseOfferingEnrollment {
  id: number
  student: {
    id: number
    name: string
    email: string
  }
  class_group: {
    id: number
    name: string
    code: string
  }
  status: EnrollmentStatus
  enrolled_at: string | null
}

export interface CourseOfferingEnrollmentQuery {
  courseOfferingId: number
  search: string
  status: EnrollmentStatus | ''
  page: number
  perPage: number
}

export interface CourseOfferingEnrollmentListResponse {
  success: true
  message: string
  data: CourseOfferingEnrollment[]
  pagination: EnrollmentPagination
}
