import { apiRequest } from '../../lib/api-client'
import type {
  AdminDashboardResponse,
  AdminDashboardQuery,
} from './types'

export function getAdminDashboard(
  query: AdminDashboardQuery = {},
  signal?: AbortSignal,
): Promise<AdminDashboardResponse> {
  const params = new URLSearchParams()
  if (query.period !== undefined) {
    params.set('period', query.period)
  }
  if (query.academicYearId !== undefined) {
    params.set('academic_year_id', String(query.academicYearId))
  }
  if (query.academicTermId !== undefined) {
    params.set('academic_term_id', String(query.academicTermId))
  }

  const queryString = params.toString()
  const path = queryString ? `admin/dashboard?${queryString}` : 'admin/dashboard'

  return apiRequest<AdminDashboardResponse>(path, { signal })
}