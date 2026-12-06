import { apiRequest } from '../../lib/api-client'
import type {
  Assessment,
  AssessmentInput,
  AssessmentListResponse,
  AssessmentScore,
  AssessmentScoreBatchItemInput,
  AssessmentScoreBatchResult,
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

export function updateAssessmentScore(
  scoreId: number,
  input: UpdateAssessmentScoreInput,
): Promise<AssessmentScore> {
  return apiRequest<AssessmentScore>(`assessment-scores/${scoreId}`, {
    method: 'PATCH',
    body: input,
  })
}

export async function getAllAssessmentScores(
  assessmentId: number,
  signal?: AbortSignal,
): Promise<AssessmentScore[]> {
  const perPage = 100
  const firstPage = await getAssessmentScores(
    assessmentId,
    { page: 1, perPage },
    signal,
  )
  const scores = [...firstPage.data]
  const lastPage = firstPage.pagination.last_page

  for (let page = 2; page <= lastPage; page += 1) {
    if (signal?.aborted) {
      break
    }
    const nextPage = await getAssessmentScores(
      assessmentId,
      { page, perPage },
      signal,
    )
    scores.push(...nextPage.data)
  }

  return scores
}

export function batchSaveAssessmentScores(
  assessmentId: number,
  items: AssessmentScoreBatchItemInput[],
): Promise<AssessmentScoreBatchResult> {
  return apiRequest<AssessmentScoreBatchResult>(
    `assessments/${assessmentId}/scores/batch`,
    {
      method: 'POST',
      body: { items },
    },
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
