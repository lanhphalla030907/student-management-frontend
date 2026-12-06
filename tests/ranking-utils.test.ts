import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildRankFrequencyMap,
  formatAcademicPeriodLabel,
  formatRankingScore,
} from '../src/features/rankings/ranking-utils.ts'

test('formatRankingScore preserves BCMath strings, formats numbers, and renders null as dash', () => {
  assert.equal(formatRankingScore('94.50'), '94.50')
  assert.equal(formatRankingScore(88.9), '88.90')
  assert.equal(formatRankingScore(null), '—')
  assert.equal(formatRankingScore(undefined), '—')
  assert.equal(formatRankingScore(''), '—')
})

test('formatAcademicPeriodLabel handles semester and annual periods', () => {
  assert.equal(
    formatAcademicPeriodLabel({
      academic_year: { id: 1, name: '2026-2027' },
      academic_term: { id: 2, name: 'Term 1' },
    }),
    '2026-2027 · Term 1',
  )

  assert.equal(
    formatAcademicPeriodLabel({
      academic_year: { id: 1, name: '2026-2027' },
      academic_term: null,
    }),
    '2026-2027',
  )
})

test('buildRankFrequencyMap counts tied ranks and excludes null incomplete ranks', () => {
  const counts = buildRankFrequencyMap([
    { rank: 1 },
    { rank: 1 },
    { rank: 3 },
    { rank: null },
    { rank: null },
  ])

  assert.equal(counts.get(1), 2)
  assert.equal(counts.get(3), 1)
  assert.equal(counts.size, 2)
})
