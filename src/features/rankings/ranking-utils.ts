import type { RankingAcademicPeriod } from './types'

export function formatRankingScore(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === '') {
    return '—'
  }

  return typeof value === 'number' ? value.toFixed(2) : String(value)
}

export function formatAcademicPeriodLabel(period: RankingAcademicPeriod): string {
  if (period.academic_term) {
    return `${period.academic_year.name} · ${period.academic_term.name}`
  }

  return period.academic_year.name
}

export function buildRankFrequencyMap<Row extends { rank: number | null }>(
  rows: Row[],
): Map<number, number> {
  const counts = new Map<number, number>()
  for (const row of rows) {
    if (row.rank !== null) {
      counts.set(row.rank, (counts.get(row.rank) ?? 0) + 1)
    }
  }
  return counts
}
