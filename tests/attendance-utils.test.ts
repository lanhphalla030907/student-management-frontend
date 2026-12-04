import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildDailyAttendanceSummaryPath,
  buildDailySummaryKey,
  buildDailySummaryMetrics,
  buildMonthlyAttendanceSummaryPath,
  buildMonthlyCalendarDays,
  buildMonthlySummaryKey,
  buildMonthlySummaryMetrics,
  clearSavedStudentDrafts,
  clearUpdatedEditDraft,
  deriveDailySummaryView,
  deriveMonthlySummaryView,
  getRosterHeaderBadges,
  isClassGroupActive,
  isDailySummaryEmpty,
  isMonthlySummaryEmpty,
  resolveInitialClassGroupId,
  resolveNextStatus,
  type DailySummaryState,
  type DraftState,
  type MonthlySummaryState,
} from '../src/features/attendance/attendance-utils.ts'

test('clearSavedStudentDrafts clears only saved students and preserves other pages', () => {
  const initialState: DraftState = {
    scope: '5:2026-12-04',
    values: {
      101: { status: 'present', note: 'Page 1 student A' },
      102: { status: 'late', note: 'Page 1 student B' },
      201: { status: 'absent', note: 'Page 2 student C' },
    },
  }

  const nextState = clearSavedStudentDrafts(
    initialState,
    '5:2026-12-04',
    [101, 102],
  )

  assert.deepEqual(nextState, {
    scope: '5:2026-12-04',
    values: {
      201: { status: 'absent', note: 'Page 2 student C' },
    },
  })
})

test('clearSavedStudentDrafts preserves drafts when scope mismatches or no ids saved', () => {
  const initialState: DraftState = {
    scope: '5:2026-12-04',
    values: {
      101: { status: 'present', note: '' },
    },
  }

  assert.equal(
    clearSavedStudentDrafts(initialState, '6:2026-12-04', [101]),
    initialState,
  )
  assert.equal(
    clearSavedStudentDrafts(initialState, '5:2026-12-04', []),
    initialState,
  )
})

test('resolveNextStatus prevents deselecting saved rows while allowing transitions', () => {
  assert.equal(resolveNextStatus('present', 'present', false), 'present')
  assert.equal(resolveNextStatus('present', 'late', false), 'late')
  assert.equal(resolveNextStatus('present', 'present', true), '')
  assert.equal(resolveNextStatus('', 'excused', true), 'excused')
})

test('resolveInitialClassGroupId prefers active class groups and handles empty lists', () => {
  const groups = [
    { id: 10, status: 'inactive' },
    { id: 20, status: 'active' },
    { id: 30, status: 'active' },
  ]

  assert.equal(resolveInitialClassGroupId(groups, ''), '20')
  assert.equal(resolveInitialClassGroupId(groups, '10'), '10')
  assert.equal(
    resolveInitialClassGroupId([{ id: 10, status: 'inactive' }], ''),
    '10',
  )
  assert.equal(resolveInitialClassGroupId([], '10'), '')
  assert.equal(isClassGroupActive({ status: 'active' }), true)
  assert.equal(isClassGroupActive({ status: 'inactive' }), false)
})

test('clearUpdatedEditDraft removes only the updated attendance id', () => {
  const state: DraftState = {
    scope: '5:2026-12-04',
    values: {
      11: { status: 'late', note: 'Updated' },
      12: { status: 'excused', note: 'Pending' },
    },
  }

  assert.deepEqual(clearUpdatedEditDraft(state, '5:2026-12-04', 11), {
    scope: '5:2026-12-04',
    values: {
      12: { status: 'excused', note: 'Pending' },
    },
  })
})

test('buildDailyAttendanceSummaryPath builds exact endpoint query per class group and date', () => {
  assert.equal(
    buildDailyAttendanceSummaryPath({ classGroupId: 12, date: '2026-12-04' }),
    'class-groups/12/attendance/summary?date=2026-12-04',
  )
  assert.equal(
    buildDailyAttendanceSummaryPath({ classGroupId: 15, date: '2026-12-03' }),
    'class-groups/15/attendance/summary?date=2026-12-03',
  )
})

test('buildDailySummaryKey updates on filter changes and post-mutation refreshes', () => {
  const initialKey = buildDailySummaryKey(12, '2026-12-04', 0)
  const afterBulkOrUpdateRefresh = buildDailySummaryKey(12, '2026-12-04', 1)
  const afterClassGroupChange = buildDailySummaryKey(13, '2026-12-04', 0)
  const afterDateChange = buildDailySummaryKey(12, '2026-12-03', 0)

  assert.notEqual(initialKey, afterBulkOrUpdateRefresh)
  assert.notEqual(initialKey, afterClassGroupChange)
  assert.notEqual(initialKey, afterDateChange)
})

test('deriveDailySummaryView handles loading, stale keys, error, forbidden, and success states', () => {
  const key = buildDailySummaryKey(12, '2026-12-04', 0)
  const staleKey = buildDailySummaryKey(11, '2026-12-04', 0)

  assert.deepEqual(deriveDailySummaryView(null, key, false), {
    dailySummary: null,
    summaryError: null,
    summaryForbidden: false,
    summaryForbiddenMessage: null,
    isLoadingSummary: false,
  })

  assert.deepEqual(deriveDailySummaryView(null, key, true), {
    dailySummary: null,
    summaryError: null,
    summaryForbidden: false,
    summaryForbiddenMessage: null,
    isLoadingSummary: true,
  })

  const staleSuccess: DailySummaryState = {
    key: staleKey,
    status: 'success',
    response: {
      class_group: { id: 11, name: 'Grade 4A', code: 'G4A' },
      date: '2026-12-04',
      summary: {
        present: 10,
        absent: 1,
        late: 0,
        excused: 0,
        total_records: 11,
        expected_active_students: 12,
        unrecorded_students: 1,
      },
    },
  }
  assert.equal(deriveDailySummaryView(staleSuccess, key, true).isLoadingSummary, true)
  assert.equal(deriveDailySummaryView(staleSuccess, key, true).dailySummary, null)

  const errorState: DailySummaryState = {
    key,
    status: 'error',
    message: 'Summary request failed',
  }
  assert.deepEqual(deriveDailySummaryView(errorState, key, true), {
    dailySummary: null,
    summaryError: 'Summary request failed',
    summaryForbidden: false,
    summaryForbiddenMessage: null,
    isLoadingSummary: false,
  })

  const forbiddenState: DailySummaryState = {
    key,
    status: 'forbidden',
    message: 'Forbidden',
  }
  assert.deepEqual(deriveDailySummaryView(forbiddenState, key, true), {
    dailySummary: null,
    summaryError: null,
    summaryForbidden: true,
    summaryForbiddenMessage: 'Forbidden',
    isLoadingSummary: false,
  })
})

test('buildDailySummaryMetrics preserves zero values and separates unrecorded from absent', () => {
  const emptySummary = {
    class_group: { id: 12, name: 'Grade 5A', code: 'G5A' },
    date: '2026-12-04',
    summary: {
      present: 0,
      absent: 0,
      late: 0,
      excused: 0,
      total_records: 0,
      expected_active_students: 0,
      unrecorded_students: 0,
    },
  }

  assert.equal(isDailySummaryEmpty(emptySummary), true)
  assert.deepEqual(
    buildDailySummaryMetrics(emptySummary).map((metric) => ({
      key: metric.key,
      value: metric.value,
    })),
    [
      { key: 'present', value: 0 },
      { key: 'absent', value: 0 },
      { key: 'late', value: 0 },
      { key: 'excused', value: 0 },
      { key: 'expected_active_students', value: 0 },
      { key: 'unrecorded_students', value: 0 },
    ],
  )

  const partialSummary = {
    class_group: { id: 12, name: 'Grade 5A', code: 'G5A' },
    date: '2026-12-04',
    summary: {
      present: 14,
      absent: 1,
      late: 2,
      excused: 1,
      total_records: 18,
      expected_active_students: 25,
      unrecorded_students: 7,
    },
  }

  assert.equal(isDailySummaryEmpty(partialSummary), false)
  const metrics = buildDailySummaryMetrics(partialSummary)
  assert.equal(metrics.find((m) => m.key === 'absent')?.value, 1)
  assert.equal(metrics.find((m) => m.key === 'unrecorded_students')?.value, 7)
  assert.equal(
    metrics.find((m) => m.key === 'unrecorded_students')?.variant,
    'warning',
  )
})

test('getRosterHeaderBadges never falls back to roster count on loading or error/forbidden states', () => {
  assert.deepEqual(
    getRosterHeaderBadges({
      dailySummary: null,
      isLoadingSummary: true,
      isInactiveGroup: false,
    }),
    [{ key: 'count', label: 'Loading…', variant: 'neutral' }],
  )

  assert.deepEqual(
    getRosterHeaderBadges({
      dailySummary: null,
      isLoadingSummary: false,
      isInactiveGroup: false,
    }),
    [{ key: 'count', label: '— expected', variant: 'neutral' }],
  )

  assert.deepEqual(
    getRosterHeaderBadges({
      dailySummary: null,
      isLoadingSummary: false,
      isInactiveGroup: true,
    }),
    [{ key: 'count', label: '— recorded', variant: 'neutral' }],
  )

  assert.deepEqual(
    getRosterHeaderBadges({
      dailySummary: {
        class_group: { id: 12, name: 'Grade 5A', code: 'G5A' },
        date: '2026-12-04',
        summary: {
          present: 0,
          absent: 0,
          late: 0,
          excused: 0,
          total_records: 0,
          expected_active_students: 0,
          unrecorded_students: 0,
        },
      },
      isLoadingSummary: false,
      isInactiveGroup: false,
    }),
    [
      { key: 'count', label: '0 expected', variant: 'info' },
      { key: 'status', label: 'All recorded', variant: 'success' },
    ],
  )
})

test('buildMonthlyAttendanceSummaryPath builds exact monthly-summary endpoint', () => {
  assert.equal(
    buildMonthlyAttendanceSummaryPath({ classGroupId: 9, month: '2026-12' }),
    'class-groups/9/attendance/monthly-summary?month=2026-12',
  )
})

test('deriveMonthlySummaryView handles loading, stale keys, error, forbidden, and success', () => {
  const activeKey = buildMonthlySummaryKey(9, '2026-12', 0)
  const staleKey = buildMonthlySummaryKey(9, '2026-11', 0)

  assert.deepEqual(deriveMonthlySummaryView(null, activeKey, false), {
    monthlySummary: null,
    monthlyError: null,
    monthlyForbidden: false,
    monthlyForbiddenMessage: null,
    isLoadingMonthly: false,
  })

  const staleState: MonthlySummaryState = {
    key: staleKey,
    status: 'success',
    response: {
      class_group: { id: 9, name: 'Grade 5A', code: 'G5A' },
      month: '2026-11',
      summary: {
        present: 10,
        absent: 0,
        late: 0,
        excused: 0,
        total_records: 10,
        attendance_percentage: 100,
      },
      daily_breakdown: [],
    },
  }
  assert.equal(deriveMonthlySummaryView(staleState, activeKey, true).isLoadingMonthly, true)
  assert.equal(deriveMonthlySummaryView(staleState, activeKey, true).monthlySummary, null)

  const forbiddenState: MonthlySummaryState = {
    key: activeKey,
    status: 'forbidden',
    message: 'Outside academic year',
  }
  assert.deepEqual(deriveMonthlySummaryView(forbiddenState, activeKey, true), {
    monthlySummary: null,
    monthlyError: null,
    monthlyForbidden: true,
    monthlyForbiddenMessage: 'Outside academic year',
    isLoadingMonthly: false,
  })

  const errorState: MonthlySummaryState = {
    key: activeKey,
    status: 'error',
    message: 'Network error',
  }
  assert.deepEqual(deriveMonthlySummaryView(errorState, activeKey, true), {
    monthlySummary: null,
    monthlyError: 'Network error',
    monthlyForbidden: false,
    monthlyForbiddenMessage: null,
    isLoadingMonthly: false,
  })
})

test('buildMonthlySummaryMetrics preserves zero records and uses backend percentage verbatim', () => {
  const zeroResponse = {
    class_group: { id: 9, name: 'Grade 5A', code: 'G5A' },
    month: '2026-12',
    summary: {
      present: 0,
      absent: 0,
      late: 0,
      excused: 0,
      total_records: 0,
      attendance_percentage: 0,
    },
    daily_breakdown: [],
  }

  assert.equal(isMonthlySummaryEmpty(zeroResponse), true)
  assert.deepEqual(
    buildMonthlySummaryMetrics(zeroResponse).map((m) => ({
      key: m.key,
      value: m.value,
    })),
    [
      { key: 'present', value: '0' },
      { key: 'absent', value: '0' },
      { key: 'late', value: '0' },
      { key: 'excused', value: '0' },
      { key: 'total_records', value: '0' },
      { key: 'attendance_percentage', value: '0%' },
    ],
  )

  const populatedResponse = {
    class_group: { id: 9, name: 'Grade 5A', code: 'G5A' },
    month: '2026-12',
    summary: {
      present: 1,
      absent: 1,
      late: 1,
      excused: 0,
      total_records: 3,
      attendance_percentage: 66.67,
    },
    daily_breakdown: [
      {
        date: '2026-12-01',
        present: 1,
        absent: 1,
        late: 1,
        excused: 0,
        total_records: 3,
      },
    ],
  }

  assert.equal(isMonthlySummaryEmpty(populatedResponse), false)
  assert.equal(
    buildMonthlySummaryMetrics(populatedResponse).find(
      (m) => m.key === 'attendance_percentage',
    )?.value,
    '66.67%',
  )
})

test('buildMonthlyCalendarDays distinguishes days with records from unrecorded days and handles leap years', () => {
  const leapFeb = buildMonthlyCalendarDays('2024-02', [
    {
      date: '2024-02-29',
      present: 12,
      absent: 1,
      late: 0,
      excused: 1,
      total_records: 14,
    },
  ])

  assert.equal(leapFeb.length, 29)
  assert.equal(leapFeb[0]?.date, '2024-02-01')
  assert.equal(leapFeb[0]?.hasRecords, false)
  assert.equal(leapFeb[28]?.date, '2024-02-29')
  assert.equal(leapFeb[28]?.hasRecords, true)
  assert.equal(leapFeb[28]?.present, 12)
  assert.equal(leapFeb[28]?.total_records, 14)

  const nonLeapFeb = buildMonthlyCalendarDays('2026-02', [])
  assert.equal(nonLeapFeb.length, 28)
  assert.equal(nonLeapFeb.every((day) => !day.hasRecords), true)
})
