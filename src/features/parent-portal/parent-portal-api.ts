import { apiRequest } from '../../lib/api-client'
import type {
  ParentAttendanceHistoryQuery,
  ParentAttendanceHistoryResponse,
  ParentAttendanceStatisticsQuery,
  ParentAttendanceStatisticsResponse,
  ParentChildrenResponse,
} from './types'
import {
  buildParentChildrenPath,
  buildParentHistoryPath,
  buildParentStatisticsPath,
} from './utils'

export function getParentChildren(
  page: number,
  perPage: number,
  signal?: AbortSignal,
): Promise<ParentChildrenResponse> {
  return apiRequest<ParentChildrenResponse>(
    buildParentChildrenPath(page, perPage),
    { signal },
  )
}

export function getParentAttendanceHistory(
  query: ParentAttendanceHistoryQuery,
  signal?: AbortSignal,
): Promise<ParentAttendanceHistoryResponse> {
  return apiRequest<ParentAttendanceHistoryResponse>(
    buildParentHistoryPath(
      query.childId,
      query.filters,
      query.page,
      query.perPage,
    ),
    { signal },
  )
}

export function getParentAttendanceStatistics(
  query: ParentAttendanceStatisticsQuery,
  signal?: AbortSignal,
): Promise<ParentAttendanceStatisticsResponse> {
  return apiRequest<ParentAttendanceStatisticsResponse>(
    buildParentStatisticsPath(query.childId, query.filters),
    { signal },
  )
}
