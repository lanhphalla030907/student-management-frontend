import { apiRequest } from '../../lib/api-client'
import type {
  AnnualClassGroupRankingQuery,
  AnnualClassGroupRankingResponse,
  ClassGroupRankingQuery,
  ClassGroupRankingResponse,
  SubjectRankingQuery,
  SubjectRankingResponse,
} from './types'

export function getSubjectRanking(
  query: SubjectRankingQuery,
  signal?: AbortSignal,
): Promise<SubjectRankingResponse> {
  const params = new URLSearchParams({
    academic_year_id: String(query.academicYearId),
    page: String(query.page),
    per_page: String(query.perPage),
  })

  if (query.academicTermId) {
    params.set('academic_term_id', String(query.academicTermId))
  }

  if (query.includeCompleted !== undefined) {
    params.set('include_completed', query.includeCompleted ? '1' : '0')
  }

  return apiRequest<SubjectRankingResponse>(
    `rankings/subjects/${query.courseOfferingId}?${params.toString()}`,
    { signal },
  )
}

export function getClassGroupRanking(
  query: ClassGroupRankingQuery,
  signal?: AbortSignal,
): Promise<ClassGroupRankingResponse> {
  const params = new URLSearchParams({
    academic_year_id: String(query.academicYearId),
    academic_term_id: String(query.academicTermId),
    page: String(query.page),
    per_page: String(query.perPage),
  })

  if (query.includeCompleted !== undefined) {
    params.set('include_completed', query.includeCompleted ? '1' : '0')
  }

  return apiRequest<ClassGroupRankingResponse>(
    `rankings/classes/${query.classGroupId}?${params.toString()}`,
    { signal },
  )
}

export function getAnnualClassGroupRanking(
  query: AnnualClassGroupRankingQuery,
  signal?: AbortSignal,
): Promise<AnnualClassGroupRankingResponse> {
  const params = new URLSearchParams({
    academic_year_id: String(query.academicYearId),
    page: String(query.page),
    per_page: String(query.perPage),
  })

  if (query.includeCompleted !== undefined) {
    params.set('include_completed', query.includeCompleted ? '1' : '0')
  }

  return apiRequest<AnnualClassGroupRankingResponse>(
    `rankings/classes/${query.classGroupId}/annual?${params.toString()}`,
    { signal },
  )
}
