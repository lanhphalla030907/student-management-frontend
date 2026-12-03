export interface FinalGrade {
  student: {
    id: number
    name: string
    email: string
  }
  course_offering: {
    id: number
    academic_year: string
    term: string | null
    course: {
      id: number
      title: string
      code: string
    }
    class_group: {
      id: number
      name: string
      code: string
    }
  }
  enrollment_status: 'enrolled' | 'dropped' | 'completed'
  final_grade: string | null
  is_complete: boolean
  missing_assessment_ids: number[]
  total_weight: string
}

export interface GradePagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface GradesListResponse {
  success: true
  message: string
  data: FinalGrade[]
  pagination: GradePagination
}
