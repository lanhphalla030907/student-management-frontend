import type { UserRole } from './types'

export type RoutePermission =
  | 'overview'
  | 'students'
  | 'classGroups'
  | 'homeroomAssignments'
  | 'courses'
  | 'courseOfferings'
  | 'enrollments'
  | 'teachers'
  | 'attendance'
  | 'parentPortal'
  | 'academicPeriods'
  | 'assessments'
  | 'rankings'
  | 'financialManagement'
  | 'timetable'

export const routeRolePermissions: Record<
  RoutePermission,
  readonly UserRole[]
> = {
  overview: ['admin'],
  students: ['admin', 'teacher'],
  classGroups: ['admin', 'teacher'],
  homeroomAssignments: ['admin'],
  courses: ['admin', 'teacher'],
  courseOfferings: ['admin', 'teacher'],
  enrollments: ['admin', 'teacher'],
  teachers: ['admin'],
  attendance: ['admin', 'teacher'],
  parentPortal: ['parent'],
  academicPeriods: ['admin'],
  assessments: ['admin', 'teacher'],
  rankings: ['admin', 'teacher'],
  financialManagement: ['admin'],
  timetable: ['admin', 'teacher'],
}

export function canAccessRoute(
  route: RoutePermission,
  role: UserRole | null,
): boolean {
  return (
    role !== null && routeRolePermissions[route].some((allowed) => allowed === role)
  )
}
