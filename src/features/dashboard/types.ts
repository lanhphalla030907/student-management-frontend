export type DashboardPeriodId = 'term-1' | 'term-2' | 'full-year'

export type DashboardStudentStatus = 'active' | 'watch' | 'incomplete'

export type RankingStatus = 'final' | 'provisional' | 'incomplete'

export type ActivityCategory = 'attendance' | 'grades' | 'enrollment' | 'finance'

export type TrendTone = 'positive' | 'negative' | 'neutral'

export interface DashboardPeriodOption {
  id: DashboardPeriodId
  label: string
  dateRange: string
}

export interface DashboardKpiMetric {
  id: string
  label: string
  value: string
  detail: string
  trend: string
  trendTone: TrendTone
}

export interface DashboardStudentRecord {
  id: number
  studentCode: string
  name: string
  email: string
  photoUrl: string | null
  classGroup: string
  homeroomTeacher: string
  status: DashboardStudentStatus
  attendanceRate: number | null
  presentDays: number
  lateDays: number
  absentDays: number
  excusedDays: number
  averageScore: number | null
  classRank: number | null
  rankStatus: RankingStatus
  lastUpdated: string
}

export interface DailyAttendancePoint {
  day: string
  dateLabel: string
  present: number
  late: number
  absent: number
  excused: number
  rate: number
}

export interface ClassAttendanceSummary {
  id: string
  classGroup: string
  homeroomTeacher: string
  enrolledStudents: number
  capacity: number | null
  occupancyRate: number | null
  present: number
  late: number
  absent: number
  excused: number
  recorded: number
  attendanceRate: number
  attendanceWeightEnabled: boolean
}

export interface AttendanceSummaryTotals {
  overallRate: number
  presentRate: number
  presentCount: number
  lateCount: number
  absentCount: number
  excusedCount: number
  recordedCount: number
  deltaLabel: string
}

export interface RecentActivityItem {
  id: string
  title: string
  description: string
  actor: string
  relativeTime: string
  timestamp: string
  category: ActivityCategory
  statusLabel: string
  statusTone: 'success' | 'info' | 'warning' | 'neutral'
}

export interface AdminNotificationItem {
  id: string
  title: string
  detail: string
  time: string
  unread: boolean
  category: ActivityCategory
}

/**
 * Backend response types for the Admin Dashboard API
 */
export interface AdminDashboardStudentsSummary {
  total: number
  active: number
  inactive: number
  new_this_month: number
}

export interface AdminDashboardTeachersSummary {
  total: number
  active: number
  unassigned_homeroom: number
}

export interface AdminDashboardClassGroupsSummary {
  total: number
  active: number
}

export interface AdminDashboardSummary {
  students: AdminDashboardStudentsSummary
  teachers: AdminDashboardTeachersSummary
  class_groups: AdminDashboardClassGroupsSummary
  // Backward-compatible flat keys
  total_students: number
  total_teachers: number
  total_class_groups: number
}

export interface AdminDashboardAttendanceSummary {
  period?: string
  start_date?: string
  end_date?: string
  date: string
  overall_rate: number
  present_count: number
  late_count: number
  absent_count: number
  excused_count: number
  recorded_count?: number
}

export type AdminDashboardAttendanceToday = AdminDashboardAttendanceSummary

export interface AdminDashboardAttendanceTrend {
  day: string
  date: string
  present: number
  late: number
  absent: number
  excused: number
  rate: number
}

export interface AdminDashboardAttendanceByClassGroup {
  id: number
  class_group: string
  code: string | null
  enrolled_students: number
  capacity: number | null
  occupancy_rate: number | null
  homeroom_teacher: string
  present_count: number
  late_count: number
  absent_count: number
  excused_count: number
  recorded_count: number
  attendance_rate: number
}

export interface AdminDashboardAttendance {
  today: AdminDashboardAttendanceToday
  summary?: AdminDashboardAttendanceSummary
  by_class_group?: AdminDashboardAttendanceByClassGroup[]
  trends: AdminDashboardAttendanceTrend[]
}

export interface AdminDashboardEnrollmentItem {
  id: number
  class_group: string
  code: string | null
  enrolled: number
  capacity: number | null
  occupancy_rate?: number | null
  homeroom_teacher: string
}

export interface AdminDashboardEnrollmentTrend {
  month: string
  label: string
  new_students: number
  cumulative_students: number
}

export interface AdminDashboardFinancial {
  outstanding_balance_by_currency: Record<string, string>
  collected_this_month_by_currency: Record<string, string>
  currencies: string[]
}

export interface AdminDashboardRecentStudent {
  id: number
  name: string
  student_code: string
  class_group: string
  class_group_code: string | null
  created_at: string
}

export interface AdminDashboardRecentPayment {
  id: number
  student_name: string
  student_code: string | null
  amount: string
  currency: string
  method: string
  paid_at: string
}

export interface AdminDashboardRecent {
  recent_students: AdminDashboardRecentStudent[]
  recent_payments: AdminDashboardRecentPayment[]
}

export interface AdminDashboardAcademicYearContext {
  id: number
  name: string
  starts_on: string | null
  ends_on: string | null
  is_current: boolean
}

export interface AdminDashboardAcademicTermContext {
  id: number
  name: string
  academic_year_id: number
  starts_on: string | null
  ends_on: string | null
  is_current: boolean
}

export interface AdminDashboardAcademicContext {
  selected_academic_year: AdminDashboardAcademicYearContext | null
  selected_academic_term: AdminDashboardAcademicTermContext | null
  current_academic_year: AdminDashboardAcademicYearContext | null
  current_academic_term: AdminDashboardAcademicTermContext | null
}

export interface AdminDashboardResponse {
  summary: AdminDashboardSummary
  attendance: AdminDashboardAttendance
  enrollment: AdminDashboardEnrollmentItem[]
  enrollment_trends?: AdminDashboardEnrollmentTrend[]
  financial: AdminDashboardFinancial
  recent: AdminDashboardRecent
  academic_context?: AdminDashboardAcademicContext
}

export interface AdminDashboardQuery {
  period?: 'today' | 'week' | 'month' | 'term' | 'year'
  academicYearId?: number
  academicTermId?: number
}

export interface EnrollmentTrendPoint {
  month: string
  label: string
  newStudents: number
  cumulativeStudents: number
}

/**
 * Transformed types for UI components (derived from backend response)
 */
export interface DashboardDataset {
  period: DashboardPeriodOption
  kpis: DashboardKpiMetric[]
  attendanceTotals: AttendanceSummaryTotals
  dailyAttendance: DailyAttendancePoint[]
  classAttendance: ClassAttendanceSummary[]
  enrollmentTrends: EnrollmentTrendPoint[]
  students: DashboardStudentRecord[]
  recentActivities: RecentActivityItem[]
  academicContext: AdminDashboardAcademicContext | null
  financial: AdminDashboardFinancial
}
