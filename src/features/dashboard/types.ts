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
  present: number
  late: number
  absent: number
  excused: number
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

export interface DashboardDataset {
  period: DashboardPeriodOption
  kpis: DashboardKpiMetric[]
  attendanceTotals: AttendanceSummaryTotals
  dailyAttendance: DailyAttendancePoint[]
  classAttendance: ClassAttendanceSummary[]
  students: DashboardStudentRecord[]
  recentActivities: RecentActivityItem[]
}
