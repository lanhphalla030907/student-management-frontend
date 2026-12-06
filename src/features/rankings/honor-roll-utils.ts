import type {
  AnnualClassGroupRankingEntry,
  ClassGroupRankingEntry,
  RankingPagination,
} from './types'

export type HonorRollTopN = 1 | 3 | 5

export interface HonorRollRecipient {
  studentId: number
  name: string
  email: string
  rank: number
  overallAverage: string | number | null
}

export interface HonorRollSelection {
  recipients: HonorRollRecipient[]
  cutoffRank: number | null
  hasTieAtCutoff: boolean
  needsMoreData: boolean
}

type RankedEntry = ClassGroupRankingEntry | AnnualClassGroupRankingEntry

function isCompleteAndRanked(entry: RankedEntry): boolean {
  return entry.is_complete === true && entry.rank !== null
}

function toRecipient(entry: RankedEntry): HonorRollRecipient {
  return {
    studentId: entry.student.id,
    name: entry.student.name,
    email: entry.student.email,
    rank: entry.rank as number,
    overallAverage: entry.overall_average,
  }
}

/**
 * Selects Honor Roll recipients from a page of ranking entries.
 *
 * Rules:
 * - Only complete students with a non-null rank are eligible.
 * - Competition ranking is respected: the cutoff rank is the Nth distinct rank.
 * - If multiple students share the cutoff rank, all tied students are included.
 * - `needsMoreData` is true when the current page does not contain enough
 *   ranked students to determine the cutoff, or when a tie at the cutoff may
 *   continue onto the next page (caller should request more data).
 */
export function selectHonorRollRecipients(
  entries: RankedEntry[],
  topN: HonorRollTopN,
  pagination?: RankingPagination | null,
): HonorRollSelection {
  const ranked = entries.filter(isCompleteAndRanked)

  if (ranked.length === 0) {
    return {
      recipients: [],
      cutoffRank: null,
      hasTieAtCutoff: false,
      needsMoreData: false,
    }
  }

  const distinctRanks: number[] = []
  for (const entry of ranked) {
    const rank = entry.rank as number
    if (!distinctRanks.includes(rank)) {
      distinctRanks.push(rank)
    }
  }

  if (distinctRanks.length < topN) {
    return {
      recipients: ranked
        .slice()
        .sort((a, b) => (a.rank as number) - (b.rank as number))
        .map(toRecipient),
      cutoffRank: distinctRanks[distinctRanks.length - 1] ?? null,
      hasTieAtCutoff: false,
      needsMoreData: hasMorePages(pagination),
    }
  }

  const cutoffRank = distinctRanks[topN - 1]

  const recipients = ranked
    .filter((entry) => (entry.rank as number) <= cutoffRank)
    .sort((a, b) => (a.rank as number) - (b.rank as number))
    .map(toRecipient)

  const tiedAtCutoff = recipients.filter(
    (recipient) => recipient.rank === cutoffRank,
  )

  const hasTieAtCutoff = tiedAtCutoff.length > 1

  return {
    recipients,
    cutoffRank,
    hasTieAtCutoff,
    needsMoreData: false,
  }
}

function hasMorePages(pagination?: RankingPagination | null): boolean {
  if (!pagination) {
    return false
  }

  return pagination.current_page < pagination.last_page
}