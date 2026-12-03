export interface HomeroomAssignmentClassGroup {
  id: number | null
  name: string | null
  code: string | null
  status: string | null
}

export interface HomeroomAssignmentTeacher {
  id: number | null
  employee_id: string | null
  first_name: string | null
  last_name: string | null
  email: string | null
  status: string | null
}

export interface HomeroomAssignmentAcademicYear {
  id: number | null
  name: string | null
  starts_on: string | null
  ends_on: string | null
}

export interface HomeroomAssignment {
  id: number
  class_group_id: number
  teacher_id: number
  academic_year_id: number
  class_group: HomeroomAssignmentClassGroup
  teacher: HomeroomAssignmentTeacher
  academic_year: HomeroomAssignmentAcademicYear
  created_at: string | null
  updated_at: string | null
}

export interface HomeroomAssignmentPagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface HomeroomAssignmentListData {
  homeroom_assignments: HomeroomAssignment[]
  pagination: HomeroomAssignmentPagination
}

export interface HomeroomAssignmentListQuery {
  academicYearId: number | null
  classGroupId: number | null
  teacherId: number | null
  page: number
  perPage: number
}

export interface HomeroomAssignmentInput {
  class_group_id: number
  teacher_id: number
  academic_year_id: number
}
