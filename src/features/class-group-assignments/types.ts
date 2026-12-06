export interface ClassGroupStudentAssignmentQuery {
  academicYearId?: number | null
  classGroupId?: number | null
  studentId?: number | null
  search?: string
  page: number
  perPage: number
}

export interface AssignmentStudent {
  id: number | null
  name: string | null
  email: string | null
  status: string | null
}

export interface AssignmentClassGroup {
  id: number | null
  name: string | null
  code: string | null
  status: string | null
}

export interface AssignmentAcademicYear {
  id: number | null
  name: string | null
  starts_on: string | null
  ends_on: string | null
}

export interface ClassGroupStudentAssignment {
  id: number
  student_id: number
  class_group_id: number
  academic_year_id: number
  student: AssignmentStudent | null
  class_group: AssignmentClassGroup | null
  academic_year: AssignmentAcademicYear | null
  created_at: string | null
  updated_at: string | null
}

export interface ClassGroupStudentAssignmentPagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface ClassGroupStudentAssignmentListResponse {
  success: true
  assignments: ClassGroupStudentAssignment[]
  pagination: ClassGroupStudentAssignmentPagination
}

export interface CreateClassGroupStudentAssignmentInput {
  student_id: number
  class_group_id: number
  academic_year_id: number
}

export interface UpdateClassGroupStudentAssignmentInput {
  class_group_id?: number
  academic_year_id?: number
}

export interface BulkClassGroupStudentAssignmentInput {
  class_group_id: number
  academic_year_id: number
  student_ids: number[]
}

export interface BulkClassGroupStudentAssignmentError {
  student_id: number
  message: string
}

export interface BulkClassGroupStudentAssignmentResult {
  assigned: ClassGroupStudentAssignment[]
  assigned_count: number
  errors: BulkClassGroupStudentAssignmentError[]
  error_count: number
}