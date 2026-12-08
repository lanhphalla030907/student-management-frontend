import type { AttendanceStatus } from '../attendance/types'

export interface ParentPagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface ParentChildClassGroup {
  id: number
  name: string
  code: string
}

export interface ParentChildAcademicYear {
  id: number
  name: string
}

export interface ParentChild {
  id: number
  name: string
  student_code: string | null
  photo_url: string | null
  age: number | null
  status: string
  relationship_type: string
  is_primary: boolean
  class_group: ParentChildClassGroup | null
  academic_year: ParentChildAcademicYear | null
  enrollment_status: string | null
}

export interface ParentChildrenResponse {
  students: ParentChild[]
  pagination: ParentPagination
}

export interface ParentAttendanceClassGroup {
  id: number
  name: string
  code: string
}

export interface ParentAttendanceRecord {
  id: number
  attendance_date: string
  status: AttendanceStatus
  note: string | null
  class_group?: ParentAttendanceClassGroup
  recorded_by?: { name: string } | null
}

export interface ParentAttendanceHistoryResponse {
  student: {
    id: number
    name: string
  }
  attendances: ParentAttendanceRecord[]
  pagination: ParentPagination
}

export interface ParentAttendanceStatisticsSummary {
  present: number
  absent: number
  late: number
  excused: number
  total_records: number
  attendance_percentage: number
}

export interface ParentAttendanceStatisticsResponse {
  student: {
    id: number
    name: string
  }
  from: string | null
  to: string | null
  class_group_id: number | null
  summary: ParentAttendanceStatisticsSummary
}

export interface ParentAttendanceFilters {
  from?: string
  to?: string
  status?: string
  class_group_id?: number
  academic_year_id?: number
}

export type ParentAttendanceStatisticsFilters = Omit<
  ParentAttendanceFilters,
  'status'
>

/**
 * Raw form values. They are parsed into API filters only when a request is
 * built, so empty form fields never reach the backend as invalid values.
 */
export interface ParentAttendanceFilterState {
  from: string
  to: string
  status: string
}

export interface ParentAttendanceHistoryQuery {
  childId: number
  filters: ParentAttendanceFilters
  page: number
  perPage: number
}

export interface ParentAttendanceStatisticsQuery {
  childId: number
  filters: ParentAttendanceStatisticsFilters
}

export interface ParentCourseOfferingSummary {
  id: number
  title: string
  code: string | null
}

export interface ParentCourseOfferingClassGroup {
  id: number
  name: string
  code: string | null
}

export interface ParentCourseOfferingDetail {
  id: number
  academic_year: string | null
  term: string | null
  academic_year_id: number | null
  academic_term_id: number | null
  course: ParentCourseOfferingSummary | null
  class_group: ParentCourseOfferingClassGroup | null
  academic_year_detail: ParentChildAcademicYear | null
  academic_term_detail: ParentChildAcademicYear | null
}

/**
 * A course offering the linked student is enrolled in. Only parent-safe
 * offering metadata and the student's own enrollment status are present.
 */
export interface ParentCourseOffering {
  enrollment_id: number
  enrollment_status: string
  enrolled_at: string | null
  course_offering: ParentCourseOfferingDetail | null
}

export interface ParentAssessmentDetail {
  id: number
  title: string
  type: string
  weight: string
  max_score: string
  is_automatic: boolean
  automatic_source: string | null
}

/**
 * An assessment for one of the student's enrolled offerings together with the
 * student's available score. `score` is null when no result is recorded and a
 * decimal string (including "0.00") when a result exists.
 */
export interface ParentAssessment {
  course_offering_id: number
  course: ParentCourseOfferingSummary | null
  class_group: ParentCourseOfferingClassGroup | null
  academic_year: string | null
  term: string | null
  assessment: ParentAssessmentDetail
  score: string | null
}

export interface ParentFinalGradeCourseOffering {
  id: number
  academic_year: string | null
  term: string | null
  course: ParentCourseOfferingSummary
  class_group: ParentCourseOfferingClassGroup
}

/**
 * A final grade result. `final_grade` is null when the result is incomplete;
 * a legitimate zero is the string "0.00". Incomplete results must never be
 * rendered as zero.
 */
export interface ParentFinalGrade {
  course_offering: ParentFinalGradeCourseOffering
  enrollment_status: string
  final_grade: string | null
  is_complete: boolean
  missing_assessment_ids: number[]
  total_weight: string
}

export interface ParentGradesResponse {
  data: ParentFinalGrade[]
  pagination: ParentPagination
}

export interface ParentGradesQuery {
  childId: number
  page: number
  perPage: number
  academicYearId?: number
}

/**
 * Parent-safe fee structure. Only fields exposed by ParentFeeStructureResource
 * are included; no student or staff identity is carried through.
 */
export interface ParentFeeStructure {
  id: number
  name: string
  academic_year: string
  term: string
  amount: string
  currency: string
  due_date: string
  status: string
  class_group: {
    id: number
    name: string
    code: string
  }
}

export interface ParentFeeStructurePage {
  fee_structures: ParentFeeStructure[]
  pagination: ParentPagination
}

export interface ParentFeeStructureQuery {
  childId: number
  page: number
  perPage: number
}

/**
 * Parent-safe invoice. Reuses the backend's outstanding amount and effective
 * status; no student identity or staff data is exposed.
 */
export interface ParentInvoice {
  id: number
  invoice_number: string
  fee_structure_name: string | null
  class_group_name: string | null
  academic_year: string | null
  term: string | null
  total_amount: string
  amount_paid: string
  outstanding_amount: string
  currency: string
  due_date: string
  issued_at: string | null
  status: string
  effective_status: string
  is_overdue: boolean
}

export interface ParentInvoicePage {
  invoices: ParentInvoice[]
  pagination: ParentPagination
}

export interface ParentInvoiceQuery {
  childId: number
  page: number
  perPage: number
}

/**
 * Parent-safe payment. Excludes received_by, note, and any other student's
 * information.
 */
export interface ParentPayment {
  id: number
  invoice_id: number
  invoice_number: string | null
  amount: string
  currency: string
  paid_at: string
  method: string | null
  reference: string | null
}

export interface ParentPaymentPage {
  payments: ParentPayment[]
  pagination: ParentPagination
}

export interface ParentPaymentQuery {
  childId: number
  page: number
  perPage: number
}

export interface ParentCurrencyBalance {
  currency: string
  total_invoiced: string
  total_paid: string
  outstanding_balance: string
  overdue_balance: string
  invoice_count: number
  overdue_invoice_count: number
}

export interface ParentAcademicProfileCurrentAcademicYear {
  id: number | null
  name: string | null
  starts_on: string | null
  ends_on: string | null
}

export interface ParentAcademicProfileCurrentClass {
  id: number | null
  name: string | null
  code: string | null
}

export interface ParentAcademicProfileCourseOfferingClassGroup {
  id: number | null
  name: string | null
  code: string | null
}

export interface ParentAcademicProfileCourseOffering {
  id: number
  academic_year: ParentAcademicProfileCurrentAcademicYear | null
  term: { id: number | null; name: string | null } | null
  course: { id: number | null; title: string | null; code: string | null } | null
  class_group: ParentAcademicProfileCourseOfferingClassGroup | null
}

export interface ParentAcademicProfileCurrentEnrollment {
  id: number
  enrollment_date: string
  status: string
  course_offering: ParentAcademicProfileCourseOffering
}

export interface ParentAcademicProfile {
  student_id: number
  admission_number: string | null
  admission_date: string | null
  student_type: string | null
  graduation_date: string | null
  current_academic_year: ParentAcademicProfileCurrentAcademicYear | null
  current_classes: ParentAcademicProfileCurrentClass[]
  enrollment_date: string | null
  enrollment_status: string | null
  current_enrollments: ParentAcademicProfileCurrentEnrollment[]
}

export interface ParentOutstandingBalance {
  student: {
    id: number
    name: string
  }
  balances: ParentCurrencyBalance[]
}

export interface ParentInvoiceDetailQuery {
  childId: number
  invoiceId: number
}

export interface ParentStudentDetail {
  id: number
  name: string
  khmer_name: string | null
  student_code: string | null
  age: number | null
  email: string
  phone: string | null
  gender: string | null
  date_of_birth: string | null
  place_of_birth: string | null
  nationality: string | null
  religion: string | null
  national_id_number: string | null
  current_address: string | null
  province: string | null
  district: string | null
  commune: string | null
  village: string | null
  street_address: string | null
  previous_address: string | null
  photo_url: string | null
  status: string
  relationship_type: string | null
  is_primary: boolean | null
  class_group: ParentChildClassGroup | null
  academic_year: ParentChildAcademicYear | null
  enrollment_status: string | null
}

/**
 * Editable profile fields a parent may supply when creating or updating a
 * student they own. Only fields present on the Student schema and safe for
 * parents to modify are included.
 */
export interface ParentStudentFormValues {
  name: string
  khmer_name: string
  email: string
  phone: string
  gender: string
  date_of_birth: string
  place_of_birth: string
  nationality: string
  religion: string
  current_address: string
  province: string
  district: string
  commune: string
  village: string
  street_address: string
  previous_address: string
}

export interface ParentStudentFieldErrors {
  [field: string]: string[]
}

export interface ParentStudentCreateInput {
  name: string
  email: string
  phone?: string | null
  gender?: string | null
  date_of_birth?: string | null
  place_of_birth?: string | null
  nationality?: string | null
  religion?: string | null
  current_address?: string | null
  province?: string | null
  district?: string | null
  commune?: string | null
  village?: string | null
  street_address?: string | null
  previous_address?: string | null
  photo?: File | null
}

export interface ParentStudentUpdateInput extends ParentStudentCreateInput {}

export type ParentStudentGender = 'male' | 'female' | 'other'

/**
 * A guardian linked to a student. Only parent-safe fields are exposed;
 * no student identity or ownership-link mutation fields are included.
 */
export interface ParentGuardian {
  id: number
  parent_profile_id: number
  full_name: string
  email: string
  phone: string | null
  address: string | null
  occupation: string | null
  relationship_type: string | null
  is_primary: boolean
  created_at: string | null
  updated_at: string | null
}

/**
 * Contact information a parent may update for their own linked profile.
 * Relationship type and primary status are intentionally excluded.
 */
export interface ParentGuardianUpdateInput {
  full_name?: string
  email?: string
  phone?: string | null
  address?: string | null
  occupation?: string | null
}

export interface ParentGuardianFieldErrors {
  [field: string]: string[]
}

export type ParentGuardianRequestState =
  | { key: string; status: 'success'; data: ParentGuardian[] }
  | {
      key: string
      status: 'error'
      kind: ParentApiErrorKind
      message: string
    }
