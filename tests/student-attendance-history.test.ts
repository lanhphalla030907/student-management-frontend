import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildStudentAttendanceFilters,
  buildStudentHistoryKey,
  buildStudentStatisticsKey,
  buildStudentStatisticsMetrics,
  deriveStudentHistoryView,
  deriveStudentStatisticsView,
  isStudentDateRangeInvalid,
  isStudentHistoryEmpty,
} from '../src/features/attendance/attendance-utils.ts'

const emptyFilterState = {
  from: '',
  to: '',
  status: '',
  classGroupId: '',
  academicYearId: '',
}

test('buildStudentAttendanceFilters omits empty values and parses ids', () => {
  assert.deepEqual(buildStudentAttendanceFilters(emptyFilterState), {})

  assert.deepEqual(
    buildStudentAttendanceFilters({
      from: '2026-01-01',
      to: '2026-01-31',
      status: 'late',
      classGroupId: '12',
      academicYearId: '3',
    }),
    {
      from: '2026-01-01',
      to: '2026-01-31',
      status: 'late',
      class_group_id: 12,
      academic_year_id: 3,
    },
  )
})

test('buildStudentAttendanceFilters drops status for the statistics endpoint', () => {
  const filters = buildStudentAttendanceFilters(
    {
      from: '2026-01-01',
      to: '',
      status: 'absent',
      classGroupId: '',
      academicYearId: '',
    },
    { includeStatus: false },
  )

  assert.deepEqual(filters, { from: '2026-01-01' })
})

test('isStudentDateRangeInvalid detects reversed ranges only when both dates exist', () => {
  assert.equal(
    isStudentDateRangeInvalid({ from: '2026-02-01', to: '2026-01-01' }),
    true,
  )
  assert.equal(
    isStudentDateRangeInvalid({ from: '2026-01-01', to: '2026-02-01' }),
    false,
  )
  assert.equal(
    isStudentDateRangeInvalid({ from: '2026-01-01', to: '' }),
    false,
  )
  assert.equal(isStudentDateRangeInvalid({ from: '', to: '' }), false)
})

test('history keys change for student, filters, page, and retry changes', () => {
  const base = buildStudentHistoryKey(7, { status: 'present' }, 1, 20, 0)

  assert.notEqual(base, buildStudentHistoryKey(8, { status: 'present' }, 1, 20, 0))
  assert.notEqual(base, buildStudentHistoryKey(7, { status: 'absent' }, 1, 20, 0))
  assert.notEqual(base, buildStudentHistoryKey(7, { status: 'present' }, 2, 20, 0))
  assert.notEqual(base, buildStudentHistoryKey(7, { status: 'present' }, 1, 20, 1))
  assert.equal(base, buildStudentHistoryKey(7, { status: 'present' }, 1, 20, 0))
})

test('statistics keys ignore status but still change for supported filters', () => {
  const withoutStatus = {
    ...emptyFilterState,
    from: '2026-01-01',
  }
  const withStatus = { ...withoutStatus, status: 'absent' }
  const statisticsFiltersWithoutStatus = buildStudentAttendanceFilters(
    withoutStatus,
    { includeStatus: false },
  )
  const statisticsFiltersWithStatus = buildStudentAttendanceFilters(withStatus, {
    includeStatus: false,
  })

  const historyOnly = buildStudentStatisticsKey(
    7,
    statisticsFiltersWithoutStatus,
    0,
  )
  const withStatusKey = buildStudentStatisticsKey(
    7,
    statisticsFiltersWithStatus,
    0,
  )
  assert.equal(historyOnly, withStatusKey)

  assert.notEqual(historyOnly, buildStudentStatisticsKey(8, { from: '2026-01-01' }, 0))
  assert.notEqual(
    historyOnly,
    buildStudentStatisticsKey(7, { from: '2026-02-01' }, 0),
  )
  assert.notEqual(historyOnly, buildStudentStatisticsKey(7, { from: '2026-01-01' }, 1))
})

test('deriveStudentHistoryView handles no context, loading, stale, error, forbidden, success', () => {
  const key = buildStudentHistoryKey(7, {}, 1, 20, 0)
  const staleKey = buildStudentHistoryKey(8, {}, 1, 20, 0)

  assert.deepEqual(deriveStudentHistoryView(null, key, false), {
    studentHistory: null,
    historyError: null,
    historyForbidden: false,
    historyForbiddenMessage: null,
    isLoadingHistory: false,
  })

  assert.deepEqual(deriveStudentHistoryView(null, key, true), {
    studentHistory: null,
    historyError: null,
    historyForbidden: false,
    historyForbiddenMessage: null,
    isLoadingHistory: true,
  })

  const success = {
    student: { id: 7, name: 'Ada', email: 'ada@example.test' },
    attendances: [],
    pagination: { current_page: 1, last_page: 1, per_page: 20, total: 0 },
  }
  assert.equal(
    deriveStudentHistoryView(
      { key: staleKey, status: 'success', response: success },
      key,
      true,
    ).isLoadingHistory,
    true,
  )
  assert.deepEqual(
    deriveStudentHistoryView(
      { key, status: 'success', response: success },
      key,
      true,
    ),
    {
      studentHistory: success,
      historyError: null,
      historyForbidden: false,
      historyForbiddenMessage: null,
      isLoadingHistory: false,
    },
  )

  assert.equal(
    deriveStudentHistoryView(
      { key, status: 'error', message: 'Boom' },
      key,
      true,
    ).historyError,
    'Boom',
  )
  const forbidden = deriveStudentHistoryView(
    { key, status: 'forbidden', message: 'Denied' },
    key,
    true,
  )
  assert.equal(forbidden.historyForbidden, true)
  assert.equal(forbidden.historyForbiddenMessage, 'Denied')
})

test('deriveStudentStatisticsView handles loading, stale, error, forbidden, success', () => {
  const key = buildStudentStatisticsKey(7, {}, 0)
  const staleKey = buildStudentStatisticsKey(7, { from: '2026-01-01' }, 0)

  assert.equal(deriveStudentStatisticsView(null, key, false).isLoadingStatistics, false)
  assert.equal(deriveStudentStatisticsView(null, key, true).isLoadingStatistics, true)

  const response = {
    student: { id: 7, name: 'Ada', email: 'ada@example.test' },
    from: null,
    to: null,
    class_group_id: null,
    summary: {
      present: 0,
      absent: 0,
      late: 0,
      excused: 0,
      total_records: 0,
      attendance_percentage: 0,
    },
  }

  assert.equal(
    deriveStudentStatisticsView(
      { key: staleKey, status: 'success', response },
      key,
      true,
    ).isLoadingStatistics,
    true,
  )
  assert.deepEqual(
    deriveStudentStatisticsView(
      { key, status: 'success', response },
      key,
      true,
    ).studentStatistics,
    response,
  )
  assert.equal(
    deriveStudentStatisticsView(
      { key, status: 'error', message: 'Nope' },
      key,
      true,
    ).statisticsError,
    'Nope',
  )
  const forbidden = deriveStudentStatisticsView(
    { key, status: 'forbidden', message: 'Denied' },
    key,
    true,
  )
  assert.equal(forbidden.statisticsForbidden, true)
  assert.equal(forbidden.statisticsForbiddenMessage, 'Denied')
})

test('buildStudentStatisticsMetrics preserves zeros and backend percentage fidelity', () => {
  const zero = {
    student: { id: 7, name: 'Ada', email: null },
    from: null,
    to: null,
    class_group_id: null,
    summary: {
      present: 0,
      absent: 0,
      late: 0,
      excused: 0,
      total_records: 0,
      attendance_percentage: 0,
    },
  }

  assert.deepEqual(
    buildStudentStatisticsMetrics(zero).map((metric) => ({
      key: metric.key,
      value: metric.value,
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

  const partial = {
    student: { id: 7, name: 'Ada', email: null },
    from: null,
    to: null,
    class_group_id: null,
    summary: {
      present: 1,
      absent: 1,
      late: 1,
      excused: 0,
      total_records: 3,
      attendance_percentage: 66.67,
    },
  }

  assert.equal(
    buildStudentStatisticsMetrics(partial).find(
      (metric) => metric.key === 'attendance_percentage',
    )?.value,
    '66.67%',
  )
})

test('isStudentHistoryEmpty treats a page with no records as empty', () => {
  assert.equal(
    isStudentHistoryEmpty({
      student: { id: 7, name: 'Ada', email: null },
      attendances: [],
      pagination: { current_page: 1, last_page: 1, per_page: 20, total: 0 },
    }),
    true,
  )
})
