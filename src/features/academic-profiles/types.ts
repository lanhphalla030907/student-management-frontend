export type StudentType = 'new' | 'transferred' | 'returning'

export type AcademicProfileErrorKind =
  | 'unauthorized'
  | 'forbidden'
  | 'not-found'
  | 'validation'
  | 'error'

export interface StudentAcademicProfileCurrentAcademicYear {
  id: number | null
  name: string | null
  starts_on: string | null
  ends_on: string | null
}

export interface StudentAcademicProfileCurrentClass {
  id: number | null
  name: string | null
  code: string | null
}

export interface StudentAcademicProfileCourse {
  id: number | null
  title: string | null
  code: string | null
}

export interface StudentAcademicProfileClassGroup {
  id: number | null
  name: string | null
  code: string | null
}

export interface StudentAcademicProfileTerm {
  id: number | null
  name: string | null
}

export interface StudentAcademicProfileCourseOffering {
  id: number
  academic_year: StudentAcademicProfileCurrentAcademicYear | null
  term: StudentAcademicProfileTerm | null
  course: StudentAcademicProfileCourse | null
  class_group: StudentAcademicProfileClassGroup | null
}

export interface StudentAcademicProfileCurrentEnrollment {
  id: number
  enrollment_date: string
  status: string
  course_offering: StudentAcademicProfileCourseOffering
}

export interface StudentAcademicProfileData {
  student_id: number
  admission_number: string | null
  admission_date: string | null
  student_type: StudentType | null
  graduation_date: string | null
  current_academic_year: StudentAcademicProfileCurrentAcademicYear | null
  current_classes: StudentAcademicProfileCurrentClass[]
  enrollment_date: string | null
  enrollment_status: string | null
  current_enrollments: StudentAcademicProfileCurrentEnrollment[]
}

export interface StudentAcademicProfileResponse {
  data: StudentAcademicProfileData
}

export interface UpdateStudentAcademicProfileInput {
  admission_date: string | null
  student_type: StudentType | null
  graduation_date: string | null
}

export interface UpdateStudentAcademicProfileFormValues {
  admission_date: string
  student_type: StudentType
  graduation_date: string
}

export type AcademicProfileRequestState =
  | { key: string; status: 'success'; data: StudentAcademicProfileData }
  | {
      key: string
      status: 'error'
      kind: AcademicProfileErrorKind
      message: string
    }

export interface AcademicProfileView {
  data: StudentAcademicProfileData | null
  errorKind: AcademicProfileErrorKind | null
  errorMessage: string | null
  isLoading: boolean
}