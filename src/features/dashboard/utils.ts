import type {
  AdminDashboardResponse,
  AdminDashboardEnrollmentItem,
  AdminDashboardRecentStudent,
  AdminDashboardRecentPayment,
  AdminDashboardAttendanceTrend,
  AdminDashboardAttendanceSummary,
  AdminDashboardAttendanceByClassGroup,
  DashboardDataset,
  DashboardKpiMetric,
  DashboardPeriodOption,
  DashboardStudentRecord,
  DailyAttendancePoint,
  ClassAttendanceSummary,
  AttendanceSummaryTotals,
  RecentActivityItem,
  EnrollmentTrendPoint,
} from './types'

function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value)
}

function formatCurrency(value: string): string {
  const num = parseFloat(value)
  if (Number.isNaN(num)) return value
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num)
}

function formatCurrencyMap(values: Record<string, string>): string {
  const entries = Object.entries(values)
  if (entries.length === 0) {
    return '0.00'
  }

  return entries
    .map(([currency, amount]) => `${formatCurrency(amount)} ${currency}`)
    .join(' · ')
}

function getRelativeTime(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays}d ago`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function getTimestamp(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const isToday = date.toDateString() === now.toDateString()
  if (isToday) {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function mapAttendanceTrendToDailyPoint(trend: AdminDashboardAttendanceTrend): DailyAttendancePoint {
  return {
    day: trend.day,
    dateLabel: trend.date,
    present: trend.present,
    late: trend.late,
    absent: trend.absent,
    excused: trend.excused,
    rate: trend.rate,
  }
}

function mapByClassGroupAttendance(item: AdminDashboardAttendanceByClassGroup): ClassAttendanceSummary {
  return {
    id: String(item.id),
    classGroup: item.class_group,
    homeroomTeacher: item.homeroom_teacher,
    enrolledStudents: item.enrolled_students,
    capacity: item.capacity,
    occupancyRate: item.occupancy_rate,
    present: item.present_count,
    late: item.late_count,
    absent: item.absent_count,
    excused: item.excused_count,
    recorded: item.recorded_count,
    attendanceRate: item.attendance_rate,
    attendanceWeightEnabled: false,
  }
}

function mapEnrollmentToClassAttendance(enrollment: AdminDashboardEnrollmentItem): ClassAttendanceSummary {
  return {
    id: String(enrollment.id),
    classGroup: enrollment.class_group,
    homeroomTeacher: enrollment.homeroom_teacher,
    enrolledStudents: enrollment.enrolled,
    capacity: enrollment.capacity ?? null,
    occupancyRate: enrollment.occupancy_rate ?? null,
    present: 0,
    late: 0,
    absent: 0,
    excused: 0,
    recorded: 0,
    attendanceRate: 0,
    attendanceWeightEnabled: false,
  }
}

function mapRecentStudentToActivity(student: AdminDashboardRecentStudent): RecentActivityItem {
  return {
    id: `student-${student.id}`,
    title: 'New student registered',
    description: `${student.name} (${student.student_code}) · ${student.class_group}`,
    actor: 'System',
    relativeTime: getRelativeTime(student.created_at),
    timestamp: getTimestamp(student.created_at),
    category: 'enrollment',
    statusLabel: 'Registered',
    statusTone: 'success',
  }
}

function mapRecentPaymentToActivity(payment: AdminDashboardRecentPayment): RecentActivityItem {
  return {
    id: `payment-${payment.id}`,
    title: 'Payment received',
    description: `${payment.student_name} paid ${formatCurrency(payment.amount)} ${payment.currency} via ${payment.method}`,
    actor: 'Finance Desk',
    relativeTime: getRelativeTime(payment.paid_at),
    timestamp: getTimestamp(payment.paid_at),
    category: 'finance',
    statusLabel: `${formatCurrency(payment.amount)} ${payment.currency}`,
    statusTone: 'success',
  }
}

function buildKpiMetrics(response: AdminDashboardResponse): DashboardKpiMetric[] {
  const { summary, financial } = response
  const students = summary.students
  const teachers = summary.teachers
  const classGroups = summary.class_groups

  const outstandingTotal = formatCurrencyMap(financial.outstanding_balance_by_currency)
  const collectedTotal = formatCurrencyMap(financial.collected_this_month_by_currency)

  return [
    {
      id: 'students',
      label: 'Students',
      value: formatNumber(students.active),
      trend: `${formatNumber(students.new_this_month)} new this month`,
      trendTone: students.new_this_month > 0 ? 'positive' : 'neutral',
      detail: `${formatNumber(students.active)} active · ${formatNumber(students.inactive)} inactive · ${formatNumber(students.total)} total`,
    },
    {
      id: 'teachers',
      label: 'Teachers',
      value: formatNumber(teachers.active),
      trend: `${formatNumber(teachers.unassigned_homeroom)} without homeroom`,
      trendTone: teachers.unassigned_homeroom > 0 ? 'neutral' : 'positive',
      detail: `${formatNumber(teachers.active)} active of ${formatNumber(teachers.total)} total`,
    },
    {
      id: 'classGroups',
      label: 'Class groups',
      value: formatNumber(classGroups.active),
      trend: `${formatNumber(classGroups.total)} total`,
      trendTone: 'neutral',
      detail: 'Active class groups with enrollment/capacity overview',
    },
    {
      id: 'finance',
      label: 'Outstanding balance',
      value: outstandingTotal,
      trend: `Collected this month: ${collectedTotal}`,
      trendTone: 'neutral',
      detail: 'Amounts shown per currency (not combined)',
    },
  ]
}

function formatPeriodLabel(period: string | undefined): string {
  switch (period) {
    case 'today':
      return 'Today'
    case 'week':
      return 'Last 7 days'
    case 'month':
      return 'This month'
    case 'term':
      return 'Selected term'
    case 'year':
      return 'Selected academic year'
    default:
      return 'Selected period'
  }
}

function buildAttendanceTotals(summary: AdminDashboardAttendanceSummary): AttendanceSummaryTotals {
  const recorded = summary.recorded_count ?? (summary.present_count + summary.late_count + summary.absent_count + summary.excused_count)
  const presentRate = recorded > 0 ? (summary.present_count / recorded) * 100 : 0

  const start = summary.start_date
  const end = summary.end_date ?? summary.date
  const range = start && end && start !== end ? `${start} to ${end}` : end
  const label = formatPeriodLabel(summary.period)

  return {
    overallRate: summary.overall_rate,
    presentRate: Math.round(presentRate * 10) / 10,
    presentCount: summary.present_count,
    lateCount: summary.late_count,
    absentCount: summary.absent_count,
    excusedCount: summary.excused_count,
    recordedCount: recorded,
    deltaLabel: `${label} (${range})`,
  }
}

function buildDashboardStudentRecord(student: AdminDashboardRecentStudent): DashboardStudentRecord {
  return {
    id: student.id,
    studentCode: student.student_code,
    name: student.name,
    email: '',
    photoUrl: null,
    classGroup: student.class_group,
    homeroomTeacher: 'Unassigned',
    status: 'active',
    attendanceRate: null,
    presentDays: 0,
    lateDays: 0,
    absentDays: 0,
    excusedDays: 0,
    averageScore: null,
    classRank: null,
    rankStatus: 'incomplete',
    lastUpdated: student.created_at,
  }
}

function mapEnrollmentTrendPoint(item: {
  month: string
  label: string
  new_students: number
  cumulative_students: number
}): EnrollmentTrendPoint {
  return {
    month: item.month,
    label: item.label,
    newStudents: item.new_students,
    cumulativeStudents: item.cumulative_students,
  }
}

export function transformDashboardResponse(
  response: AdminDashboardResponse,
  periodOption: DashboardPeriodOption,
): DashboardDataset {
  const kpis = buildKpiMetrics(response)
  const attendanceSummary = response.attendance.summary ?? response.attendance.today
  const attendanceTotals = buildAttendanceTotals(attendanceSummary)
  const dailyAttendance = response.attendance.trends.map(mapAttendanceTrendToDailyPoint)
  const classAttendance = (response.attendance.by_class_group?.length
    ? response.attendance.by_class_group.map(mapByClassGroupAttendance)
    : response.enrollment.map(mapEnrollmentToClassAttendance))
  const enrollmentTrends = (response.enrollment_trends ?? []).map(mapEnrollmentTrendPoint)
  const students = response.recent.recent_students.map(buildDashboardStudentRecord)
  const recentActivities = [
    ...response.recent.recent_students.map(mapRecentStudentToActivity),
    ...response.recent.recent_payments.map(mapRecentPaymentToActivity),
  ].slice(0, 10)

  return {
    period: periodOption,
    kpis,
    attendanceTotals,
    dailyAttendance,
    classAttendance,
    enrollmentTrends,
    students,
    recentActivities,
    academicContext: response.academic_context ?? null,
    financial: response.financial,
  }
}
