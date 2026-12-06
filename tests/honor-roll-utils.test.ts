import assert from 'node:assert/strict'
import test from 'node:test'

import { selectHonorRollRecipients } from '../src/features/rankings/honor-roll-utils.ts'

function makeEntry(
  id: number,
  rank: number | null,
  isComplete = true,
  overallAverage: string | number | null = 90,
) {
  return {
    student: { id, name: `Student ${id}`, email: `s${id}@example.com` },
    enrollment_complete: isComplete,
    missing_course_offering_ids: [],
    courses: [],
    overall_average: overallAverage,
    total_credits: 10,
    is_complete: isComplete,
    rank,
  }
}

test('selects top 1 student by rank', () => {
  const result = selectHonorRollRecipients(
    [makeEntry(1, 1), makeEntry(2, 2), makeEntry(3, 3)],
    1,
  )
  assert.equal(result.recipients.length, 1)
  assert.equal(result.recipients[0].studentId, 1)
  assert.equal(result.cutoffRank, 1)
})

test('selects top 3 students by distinct rank', () => {
  const result = selectHonorRollRecipients(
    [makeEntry(1, 1), makeEntry(2, 2), makeEntry(3, 3), makeEntry(4, 4)],
    3,
  )
  assert.equal(result.recipients.length, 3)
  assert.deepEqual(
    result.recipients.map((r) => r.studentId),
    [1, 2, 3],
  )
  assert.equal(result.cutoffRank, 3)
})

test('includes all tied students at the cutoff rank', () => {
  // Two students tied at rank 2, top 3 => ranks 1,2,2,3 all included (4 total)
  const result = selectHonorRollRecipients(
    [makeEntry(1, 1), makeEntry(2, 2), makeEntry(3, 2), makeEntry(4, 3)],
    3,
  )
  assert.equal(result.recipients.length, 4)
  assert.equal(result.hasTieAtCutoff, false)
  assert.equal(result.cutoffRank, 3)
})

test('includes all tied students when cutoff rank itself is tied', () => {
  // Top 2, but ranks 1,2,2 => cutoff rank 2 has two students
  const result = selectHonorRollRecipients(
    [makeEntry(1, 1), makeEntry(2, 2), makeEntry(3, 2), makeEntry(4, 3)],
    2,
  )
  assert.equal(result.recipients.length, 3)
  assert.equal(result.cutoffRank, 2)
  assert.equal(result.hasTieAtCutoff, true)
})

test('excludes incomplete students', () => {
  const result = selectHonorRollRecipients(
    [makeEntry(1, 1, false), makeEntry(2, 2), makeEntry(3, 3)],
    3,
  )
  assert.deepEqual(
    result.recipients.map((r) => r.studentId),
    [2, 3],
  )
})

test('excludes students with null rank', () => {
  const result = selectHonorRollRecipients(
    [makeEntry(1, null), makeEntry(2, 2), makeEntry(3, 3)],
    3,
  )
  assert.deepEqual(
    result.recipients.map((r) => r.studentId),
    [2, 3],
  )
})

test('returns empty when no eligible students', () => {
  const result = selectHonorRollRecipients(
    [makeEntry(1, null), makeEntry(2, 1, false)],
    3,
  )
  assert.equal(result.recipients.length, 0)
  assert.equal(result.cutoffRank, null)
})

test('flags needsMoreData when fewer ranked students than topN and more pages exist', () => {
  const result = selectHonorRollRecipients(
    [makeEntry(1, 1)],
    3,
    { current_page: 1, last_page: 2, per_page: 1, total: 5 },
  )
  assert.equal(result.needsMoreData, true)
})

test('does not flag needsMoreData on last page', () => {
  const result = selectHonorRollRecipients(
    [makeEntry(1, 1)],
    3,
    { current_page: 2, last_page: 2, per_page: 1, total: 5 },
  )
  assert.equal(result.needsMoreData, false)
})

test('preserves competition ranking gaps (1,2,2,4)', () => {
  const result = selectHonorRollRecipients(
    [makeEntry(1, 1), makeEntry(2, 2), makeEntry(3, 2), makeEntry(4, 4)],
    3,
  )
  // distinct ranks are 1,2,4 => top 3 distinct = cutoff rank 4
  assert.equal(result.cutoffRank, 4)
  assert.equal(result.recipients.length, 4)
})

test('selects top 5 students by distinct rank', () => {
  const result = selectHonorRollRecipients(
    [
      makeEntry(1, 1),
      makeEntry(2, 2),
      makeEntry(3, 3),
      makeEntry(4, 4),
      makeEntry(5, 5),
      makeEntry(6, 6),
    ],
    5,
  )
  assert.equal(result.recipients.length, 5)
  assert.deepEqual(
    result.recipients.map((r) => r.studentId),
    [1, 2, 3, 4, 5],
  )
  assert.equal(result.cutoffRank, 5)
  assert.equal(result.hasTieAtCutoff, false)
})

test('includes all students tied at the 5th position cutoff', () => {
  // Two students tied at rank 5 => top 5 distinct includes both (6 total)
  const result = selectHonorRollRecipients(
    [
      makeEntry(1, 1),
      makeEntry(2, 2),
      makeEntry(3, 3),
      makeEntry(4, 4),
      makeEntry(5, 5),
      makeEntry(6, 5),
      makeEntry(7, 6),
    ],
    5,
  )
  assert.equal(result.recipients.length, 6)
  assert.equal(result.cutoffRank, 5)
  assert.equal(result.hasTieAtCutoff, true)
  assert.deepEqual(
    result.recipients.map((r) => r.studentId),
    [1, 2, 3, 4, 5, 6],
  )
})

test('top 5 returns all available ranked students when fewer than 5 exist', () => {
  const result = selectHonorRollRecipients(
    [makeEntry(1, 1), makeEntry(2, 2), makeEntry(3, 3)],
    5,
    { current_page: 1, last_page: 1, per_page: 100, total: 3 },
  )
  assert.equal(result.recipients.length, 3)
  assert.equal(result.needsMoreData, false)
})