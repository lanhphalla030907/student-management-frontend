export type ManualAssessmentType =
  | 'assignment'
  | 'quiz'
  | 'midterm'
  | 'final'
  | 'participation'
  | 'other'

export type AssessmentType = ManualAssessmentType | 'attendance'

export interface AssessmentCourseOffering {
  id: number | null
  academic_year: string | null
  term: string | null
  course: {
    id: number | null
    title: string | null
    code: string | null
  }
  class_group: {
    id: number | null
    name: string | null
    code: string | null
  }
}

export interface Assessment {
  id: number
  title: string
  type: AssessmentType
  automatic_source?: string | null
  is_automatic?: boolean
  max_score: string
  weight: string
  description: string | null
  course_offering: AssessmentCourseOffering
  created_at: string | null
  updated_at: string | null
}

export interface AssessmentInput {
  title: string
  type: ManualAssessmentType
  max_score: string
  weight: string
  description: string | null
}

export interface AssessmentPagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface AssessmentListResponse {
  success: true
  message: string
  data: Assessment[]
  pagination: AssessmentPagination
}

export interface AssessmentScore {
  id: number
  score: string
  remarks: string | null
  enrollment: {
    id: number | null
    status: 'enrolled' | 'dropped' | 'completed' | null
    student: {
      id: number | null
      name: string | null
      email: string | null
    }
  }
  assessment: {
    id: number | null
    title: string | null
    type: AssessmentType | null
    max_score: string | null
    weight: string | null
    course_offering_id: number | null
  }
  created_at: string | null
  updated_at: string | null
}

export interface AssessmentScoreInput {
  enrollment_id: number
  score: string
  remarks: string | null
}

export interface UpdateAssessmentScoreInput {
  score?: string
  remarks?: string | null
}

export interface AssessmentScoreBatchItemInput {
  enrollment_id: number
  score: string
  remarks: string | null
}

export interface AssessmentScoreBatchError {
  enrollment_id: number
  message: string
}

export interface AssessmentScoreBatchResult {
  created: AssessmentScore[]
  updated: AssessmentScore[]
  errors: AssessmentScoreBatchError[]
}

export interface AssessmentScoresResponse {
  success: true
  message: string
  data: AssessmentScore[]
  pagination: AssessmentPagination
}
