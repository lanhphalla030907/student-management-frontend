export type RankingStatus = 'final' | 'provisional' | string

export interface RankingPagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface RankingAcademicYearSummary {
  id: number
  name: string
}

export interface RankingAcademicTermSummary {
  id: number | null
  name: string
}

export interface RankingAcademicPeriod {
  academic_year: RankingAcademicYearSummary
  academic_term: RankingAcademicTermSummary | null
}

export interface RankingStudentIdentity {
  id: number
  name: string
  email: string
}

export interface SubjectRankingQuery {
  courseOfferingId: number
  academicYearId: number
  academicTermId?: number | null
  includeCompleted?: boolean
  page: number
  perPage: number
}

export interface SubjectRankingEntry {
  student: RankingStudentIdentity
  enrollment_id: number
  enrollment_status: string
  final_grade: string | number | null
  is_complete: boolean
  missing_assessment_ids: number[]
  rank: number | null
}

export interface SubjectRankingData {
  ranking_status: RankingStatus
  course_offering: {
    id: number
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
  academic_period: RankingAcademicPeriod
  rankings: SubjectRankingEntry[]
}

export interface SubjectRankingResponse {
  success: boolean
  message: string
  data: SubjectRankingData
  pagination: RankingPagination
}

export interface ClassGroupRankingQuery {
  classGroupId: number
  academicYearId: number
  academicTermId: number
  includeCompleted?: boolean
  page: number
  perPage: number
}

export interface ClassRequiredCourseOffering {
  course_offering_id: number
  course_id: number
  subject_name: string
  course_code: string
  credits: number
}

export interface ClassRankingSubjectResult {
  course_offering_id: number
  course_id: number
  subject_name: string
  course_code: string
  credits: number
  enrollment_id: number | null
  enrollment_status: string | null
  final_grade: string | number | null
  is_complete: boolean
  missing_assessment_ids: number[]
}

export interface ClassGroupRankingEntry {
  student: RankingStudentIdentity
  enrollment_complete: boolean
  missing_course_offering_ids: number[]
  subjects: ClassRankingSubjectResult[]
  overall_average: string | number | null
  total_credits: number
  is_complete: boolean
  rank: number | null
}

export interface ClassGroupRankingData {
  ranking_status: RankingStatus
  class_group: {
    id: number
    name: string
    code: string
  }
  academic_period: RankingAcademicPeriod
  required_course_offerings: ClassRequiredCourseOffering[]
  required_subject_count: number
  total_credits: number
  rankings: ClassGroupRankingEntry[]
}

export interface ClassGroupRankingResponse {
  success: boolean
  message: string
  data: ClassGroupRankingData
  pagination: RankingPagination
}

export interface AnnualClassGroupRankingQuery {
  classGroupId: number
  academicYearId: number
  includeCompleted?: boolean
  page: number
  perPage: number
}

export interface AnnualRequiredCourse {
  course_id: number
  subject_name: string
  course_code: string
  credits: number
  course_offering_ids: number[]
}

export interface AnnualRequiredCourseOffering {
  course_offering_id: number
  course_id: number
  subject_name: string
  course_code: string
  credits: number
  status: string
  academic_term: RankingAcademicTermSummary | null
}

export interface AnnualStudentCourseOfferingResult {
  course_offering_id: number
  academic_term: RankingAcademicTermSummary | null
  status: string
  credits: number
  enrollment_id: number | null
  enrollment_status: string | null
  final_grade: string | number | null
  is_complete: boolean
  missing_assessment_ids: number[]
}

export interface AnnualStudentCourseResult {
  course_id: number
  subject_name: string
  course_code: string
  credits: number
  annual_course_grade: string | number | null
  is_complete: boolean
  missing_course_offering_ids: number[]
  offerings: AnnualStudentCourseOfferingResult[]
}

export interface AnnualClassGroupRankingEntry {
  student: RankingStudentIdentity
  enrollment_complete: boolean
  missing_course_offering_ids: number[]
  courses: AnnualStudentCourseResult[]
  overall_average: string | number | null
  total_credits: number
  is_complete: boolean
  rank: number | null
}

export interface AnnualClassGroupRankingData {
  ranking_status: RankingStatus
  ranking_mode: string
  class_group: {
    id: number
    name: string
    code: string
  }
  academic_period: RankingAcademicPeriod
  required_courses: AnnualRequiredCourse[]
  required_course_offerings: AnnualRequiredCourseOffering[]
  required_course_count: number
  required_subject_count: number
  required_course_offering_count: number
  total_credits: number
  rankings: AnnualClassGroupRankingEntry[]
}

export interface AnnualClassGroupRankingResponse {
  success: boolean
  message: string
  data: AnnualClassGroupRankingData
  pagination: RankingPagination
}
