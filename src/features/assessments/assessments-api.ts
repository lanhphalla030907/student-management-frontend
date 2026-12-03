import { apiRequest } from '../../lib/api-client'
import type {
  Assessment,
  AssessmentInput,
  AssessmentListResponse,
  AssessmentScore,
  AssessmentScoreInput,
  AssessmentScoresResponse,
  UpdateAssessmentScoreInput,
} from './types'

export function getAssessments(
  courseOfferingId: number,
  query: { page: number; perPage: number },
  signal?: AbortSignal,
): Promise<AssessmentListResponse> {
  const params = new URLSearchParams({
    page: String(query.page),
    per_page: String(query.perPage),
  })

  return apiRequest<AssessmentListResponse>(
    `course-offerings/${courseOfferingId}/assessments?${params.toString()}`,
    { signal },
  )
}

export function createAssessment(
  courseOfferingId: number,
  input: AssessmentInput,
): Promise<Assessment> {
  return apiRequest<Assessment>(
    `course-offerings/${courseOfferingId}/assessments`,
    {
      method: 'POST',
      body: input,
    },
  )
}

export function getAssessment(
  assessmentId: number,
  signal?: AbortSignal,
): Promise<Assessment> {
  return apiRequest<Assessment>(`assessments/${assessmentId}`, { signal })
}

export function updateAssessment(
  assessmentId: number,
  input: AssessmentInput,
): Promise<Assessment> {
  return apiRequest<Assessment>(`assessments/${assessmentId}`, {
    method: 'PATCH',
    body: input,
  })
}

export function deleteAssessment(assessmentId: number): Promise<null> {
  return apiRequest<null>(`assessments/${assessmentId}`, {
    method: 'DELETE',
  })
}

export function getAssessmentScores(
  assessmentId: number,
  query: { page: number; perPage: number },
  signal?: AbortSignal,
): Promise<AssessmentScoresResponse> {
  const params = new URLSearchParams({
    page: String(query.page),
    per_page: String(query.perPage),
  })

  return apiRequest<AssessmentScoresResponse>(
    `assessments/${assessmentId}/scores?${params.toString()}`,
    { signal },
  )
}

export function createAssessmentScore(
  assessmentId: number,
  input: AssessmentScoreInput,
): Promise<AssessmentScore> {
  return apiRequest<AssessmentScore>(
    `assessments/${assessmentId}/scores`,
    {
      method: 'POST',
      body: input,
    },
  )
}

export function updateAssessmentScore(
  scoreId: number,
  input: UpdateAssessmentScoreInput,
): Promise<AssessmentScore> {
  return apiRequest<AssessmentScore>(`assessment-scores/${scoreId}`, {
    method: 'PATCH',
    body: input,
  })
}
