import type { ComponentType } from 'react'

import type { RoutePermission } from '../../features/auth/role-access'
import { canAccessRoute } from '../../features/auth/role-access'
import type { UserRole } from '../../features/auth/types'
import type { IconProps } from '../ui/icons'
import {
  AcademicPeriodsIcon,
  AttendanceIcon,
  AwardIcon,
  ClassGroupsIcon,
  BellIcon,
  ClockIcon,
  CourseOfferingsIcon,
  CoursesIcon,
  EnrollmentsIcon,
  FinancialIcon,
  OverviewIcon,
  ParentPortalIcon,
  StudentsIcon,
  TeachersIcon,
  TrendingUpIcon,
} from '../ui/icons'

export interface NavItem {
  to: string
  label: string
  teacherLabel?: string
  permission: RoutePermission
  icon: ComponentType<IconProps>
  end?: boolean
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

export const navGroups: NavGroup[] = [
  {
    label: 'Workspace',
    items: [
      {
        to: '/',
        label: 'Overview',
        permission: 'overview',
        icon: OverviewIcon,
        end: true,
      },
    ],
  },
  {
    label: 'People',
    items: [
      {
        to: '/students',
        label: 'Students',
        teacherLabel: 'Assigned students',
        permission: 'students',
        icon: StudentsIcon,
      },
      {
        to: '/teachers',
        label: 'Teachers',
        permission: 'teachers',
        icon: TeachersIcon,
      },
    ],
  },
  {
    label: 'Academics',
    items: [
      {
        to: '/class-groups',
        label: 'Class groups',
        teacherLabel: 'Assigned class groups',
        permission: 'classGroups',
        icon: ClassGroupsIcon,
      },
      {
        to: '/homeroom-assignments',
        label: 'Homeroom assignments',
        permission: 'homeroomAssignments',
        icon: TeachersIcon,
      },
      {
        to: '/attendance',
        label: 'Attendance',
        permission: 'attendance',
        icon: AttendanceIcon,
      },
      {
        to: '/courses',
        label: 'Courses',
        teacherLabel: 'Assigned courses',
        permission: 'courses',
        icon: CoursesIcon,
      },
      {
        to: '/course-offerings',
        label: 'Course offerings',
        teacherLabel: 'Assigned course offerings',
        permission: 'courseOfferings',
        icon: CourseOfferingsIcon,
      },
      {
        to: '/academic-periods',
        label: 'Academic periods',
        permission: 'academicPeriods',
        icon: AcademicPeriodsIcon,
      },
      {
        to: '/announcements',
        label: 'Announcements',
        permission: 'academicPeriods',
        icon: BellIcon,
      },
      {
        to: '/school-events',
        label: 'School events',
        permission: 'academicPeriods',
        icon: ClockIcon,
      },
      {
        to: '/assessments',
        label: 'Assessments',
        teacherLabel: 'Assigned assessments',
        permission: 'assessments',
        icon: AwardIcon,
      },
      {
        to: '/rankings',
        label: 'Rankings',
        permission: 'rankings',
        icon: TrendingUpIcon,
      },
      {
        to: '/honor-roll',
        label: 'Honor Roll',
        permission: 'rankings',
        icon: AwardIcon,
      },
      {
        to: '/enrollments',
        label: 'Enrollments',
        teacherLabel: 'Assigned enrollments',
        permission: 'enrollments',
        icon: EnrollmentsIcon,
      },
      {
        to: '/timetable',
        label: 'Timetable',
        teacherLabel: 'Assigned timetable',
        permission: 'timetable',
        icon: ClockIcon,
      },
    ],
  },
  {
    label: 'Finance',
    items: [
      {
        to: '/fee-structures',
        label: 'Fee structures',
        permission: 'financialManagement',
        icon: FinancialIcon,
      },
      {
        to: '/invoices',
        label: 'Invoices',
        permission: 'financialManagement',
        icon: FinancialIcon,
      },
      {
        to: '/payments',
        label: 'Payments',
        permission: 'financialManagement',
        icon: FinancialIcon,
      },
      {
        to: '/financial-dashboard',
        label: 'Financial dashboard',
        permission: 'financialManagement',
        icon: FinancialIcon,
      },
      {
        to: '/financial-reports',
        label: 'Financial reports',
        permission: 'financialManagement',
        icon: FinancialIcon,
      },
    ],
  },
  {
    label: 'Portal',
    items: [
      {
        to: '/',
        label: 'Parent Portal',
        permission: 'parentPortal',
        icon: ParentPortalIcon,
        end: true,
      },
      {
        to: '/parent/dashboard',
        label: 'My children',
        permission: 'parentPortal',
        icon: StudentsIcon,
      },
      {
        to: '/parent/attendance',
        label: 'Attendance',
        permission: 'parentPortal',
        icon: AttendanceIcon,
      },
      {
        to: '/parent/academic-performance',
        label: 'Academic performance',
        permission: 'parentPortal',
        icon: AwardIcon,
      },
      {
        to: '/parent/finance',
        label: 'Finance',
        permission: 'parentPortal',
        icon: FinancialIcon,
      },
    ],
  },
]

export const roleLabels: Record<UserRole, string> = {
  admin: 'Administrator',
  teacher: 'Teaching workspace',
  parent: 'Parent portal',
  user: 'Restricted account',
}

export function getRoleLabel(role: UserRole | null): string {
  return role ? roleLabels[role] : 'Account'
}

export function getNavLabel(item: NavItem, role: UserRole | null): string {
  if (role === 'teacher') {
    return item.teacherLabel ?? item.label
  }

  return item.label
}

export function getVisibleNavGroups(role: UserRole | null): NavGroup[] {
  return navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => canAccessRoute(item.permission, role)),
    }))
    .filter((group) => group.items.length > 0)
}

export interface NavContext {
  groupLabel: string
  item: NavItem
  label: string
}

export function getCurrentNavContext(
  pathname: string,
  role: UserRole | null,
): NavContext | null {
  for (const group of getVisibleNavGroups(role)) {
    for (const item of group.items) {
      const matches = item.end
        ? pathname === item.to
        : pathname === item.to || pathname.startsWith(`${item.to}/`)

      if (matches) {
        return { groupLabel: group.label, item, label: getNavLabel(item, role) }
      }
    }
  }

  return null
}
