import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildParentAttendanceFilters,
  buildParentChildrenPath,
  buildParentHistoryKey,
  buildParentHistoryPath,
  buildParentStatisticsFilters,
  buildParentStatisticsKey,
  buildParentStatisticsMetrics,
  buildParentStatisticsPath,
  classifyParentApiStatus,
  deriveParentRequestView,
  getParentHistoryTotal,
  isParentStatisticsEmpty,
  resolveParentChildSelection,
  toParentHistoryRow,
  type ParentRequestState,
} from '../src/features/parent-portal/utils.ts'
import type {
  ParentAttendanceHistoryResponse,
  ParentAttendanceStatisticsResponse,
  ParentChild,
} from '../src/features/parent-portal/types.ts'

const emptyFilters = { from: '', to: '', status: '' }

function child(id: number, name: string): ParentChild {
  return {
    id,
    name,
    age: 12,
    status: 'active',
    relationship_type: 'guardian',
    is_primary: false,
  }
}

function historyResponse(
  overrides: Partial<ParentAttendanceHistoryResponse> = {},
): ParentAttendanceHistoryResponse {
  return {
    student: { id: 7, name: 'Ada' },
    attendances: [],
    pagination: { current_page: 1, last_page: 1, per_page: 20, total: 0 },
    ...overrides,
  }
}

function statisticsResponse(
  overrides: Partial<ParentAttendanceStatisticsResponse> = {},
): ParentAttendanceStatisticsResponse {
  return {
    student: { id: 7, name: 'Ada' },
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
    ...overrides,
  }
}

test('parent attendance filters omit empty values and keep status only for history', () => {
  assert.deepEqual(buildParentAttendanceFilters(emptyFilters), {})

  const populated = {
    from: '2026-01-01',
    to: '2026-01-31',
    status: 'late',
  }

  assert.deepEqual(buildParentAttendanceFilters(populated), {
    from: '2026-01-01',
    to: '2026-01-31',
    status: 'late',
  })

  assert.deepEqual(buildParentStatisticsFilters(populated), {
    from: '2026-01-01',
    to: '2026-01-31',
  })
})

test('history path includes pagination and only populated filters', () => {
  assert.equal(
    buildParentHistoryPath(
      7,
      { from: '2026-01-01', to: '2026-01-31', status: 'late' },
      2,
      20,
    ),
    'parent/me/students/7/attendance?page=2&per_page=20&from=2026-01-01&to=2026-01-31&status=late',
  )

  assert.equal(
    buildParentHistoryPath(7, {}, 1, 20),
    'parent/me/students/7/attendance?page=1&per_page=20',
  )
})

test('statistics path never sends status, page, or per_page', () => {
  assert.equal(
    buildParentStatisticsPath(7, {
      from: '2026-01-01',
      to: '2026-01-31',
      status: 'absent',
      class_group_id: 3,
      academic_year_id: 2,
    }),
    'parent/me/students/7/attendance/statistics?from=2026-01-01&to=2026-01-31&class_group_id=3&academic_year_id=2',
  )

  assert.equal(
    buildParentStatisticsPath(7, {}),
    'parent/me/students/7/attendance/statistics',
  )
})

test('children path uses backend pagination parameters', () => {
  assert.equal(
    buildParentChildrenPath(2, 100),
    'parent/me/students?page=2&per_page=100',
  )
})

test('child selection auto-selects a single child and requires a choice for many', () => {
  assert.equal(resolveParentChildSelection([], null), null)

  const onlyChild = child(7, 'Ada')
  assert.equal(resolveParentChildSelection([onlyChild], null), onlyChild)
  assert.equal(resolveParentChildSelection([onlyChild], 999), onlyChild)

  const first = child(7, 'Ada')
  const second = child(8, 'Grace')
  const many = [first, second]

  assert.equal(resolveParentChildSelection(many, null), null)
  assert.equal(resolveParentChildSelection(many, 8), second)
  assert.equal(resolveParentChildSelection(many, 999), null)
})

test('history keys change for child, filters, page, per page, and retry', () => {
  const base = buildParentHistoryKey(7, { status: 'present' }, 1, 20, 0)

  assert.notEqual(base, buildParentHistoryKey(8, { status: 'present' }, 1, 20, 0))
  assert.notEqual(base, buildParentHistoryKey(7, { status: 'absent' }, 1, 20, 0))
  assert.notEqual(base, buildParentHistoryKey(7, { status: 'present' }, 2, 20, 0))
  assert.notEqual(base, buildParentHistoryKey(7, { status: 'present' }, 1, 10, 0))
  assert.notEqual(base, buildParentHistoryKey(7, { status: 'present' }, 1, 20, 1))
  assert.equal(base, buildParentHistoryKey(7, { status: 'present' }, 1, 20, 0))
})

test('statistics keys ignore status but change for supported inputs', () => {
  const withoutStatus = buildParentStatisticsFilters({
    from: '2026-01-01',
    to: '',
    status: '',
  })
  const withStatus = buildParentStatisticsFilters({
    from: '2026-01-01',
    to: '',
    status: 'absent',
  })
  const base = buildParentStatisticsKey(7, withoutStatus, 0)

  assert.equal(base, buildParentStatisticsKey(7, withStatus, 0))
  assert.notEqual(base, buildParentStatisticsKey(8, withoutStatus, 0))
  assert.notEqual(
    base,
    buildParentStatisticsKey(7, { from: '2026-02-01' }, 0),
  )
  assert.notEqual(base, buildParentStatisticsKey(7, withoutStatus, 1))
})

test('deriveParentRequestView distinguishes context, loading, stale, success, and error kinds', () => {
  const key = buildParentHistoryKey(7, {}, 1, 20, 0)
  const staleKey = buildParentHistoryKey(8, {}, 1, 20, 0)
  const response = historyResponse()

  assert.deepEqual(deriveParentRequestView(null, key, false), {
    data: null,
    errorKind: null,
    errorMessage: null,
    isLoading: false,
  })

  assert.deepEqual(deriveParentRequestView(null, key, true), {
    data: null,
    errorKind: null,
    errorMessage: null,
    isLoading: true,
  })

  const staleState: ParentRequestState<ParentAttendanceHistoryResponse> = {
    key: staleKey,
    status: 'success',
    data: response,
  }
  assert.equal(
    deriveParentRequestView(staleState, key, true).isLoading,
    true,
  )

  const successState: ParentRequestState<ParentAttendanceHistoryResponse> = {
    key,
    status: 'success',
    data: response,
  }
  assert.deepEqual(deriveParentRequestView(successState, key, true), {
    data: response,
    errorKind: null,
    errorMessage: null,
    isLoading: false,
  })

  for (const kind of ['unauthorized', 'forbidden', 'not-found', 'error'] as const) {
    assert.deepEqual(
      deriveParentRequestView(
        { key, status: 'error', kind, message: 'Denied' },
        key,
        true,
      ),
      {
        data: null,
        errorKind: kind,
        errorMessage: 'Denied',
        isLoading: false,
      },
    )
  }
})

test('buildParentStatisticsMetrics preserves zero values and backend percentage', () => {
  assert.deepEqual(
    buildParentStatisticsMetrics(statisticsResponse()).map((metric) => ({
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

  const partial = statisticsResponse({
    summary: {
      present: 1,
      absent: 1,
      late: 1,
      excused: 0,
      total_records: 3,
      attendance_percentage: 66.67,
    },
  })

  assert.equal(
    buildParentStatisticsMetrics(partial).find(
      (metric) => metric.key === 'attendance_percentage',
    )?.value,
    '66.67%',
  )
})

test('zero records is distinct from recorded absences', () => {
  assert.equal(isParentStatisticsEmpty(statisticsResponse()), true)

  assert.equal(
    isParentStatisticsEmpty(
      statisticsResponse({
        summary: {
          present: 0,
          absent: 1,
          late: 0,
          excused: 0,
          total_records: 1,
          attendance_percentage: 0,
        },
      }),
    ),
    false,
  )
})

test('parent history rows expose only parent-safe fields', () => {
  const row = toParentHistoryRow({
    id: 31,
    attendance_date: '2026-01-15',
    status: 'late',
    note: 'Traffic',
    class_group: { id: 4, name: 'Grade 8', code: 'G8' },
    recorded_by: { name: 'Teacher One' },
  })

  assert.deepEqual(row, {
    id: 31,
    attendanceDate: '2026-01-15',
    status: 'late',
    note: 'Traffic',
    classGroupName: 'Grade 8',
    classGroupCode: 'G8',
    recordedByName: 'Teacher One',
  })
  assert.equal('email' in row, false)

  assert.deepEqual(
    toParentHistoryRow({
      id: 32,
      attendance_date: '2026-01-16',
      status: 'present',
      note: null,
    }),
    {
      id: 32,
      attendanceDate: '2026-01-16',
      status: 'present',
      note: null,
      classGroupName: null,
      classGroupCode: null,
      recordedByName: null,
    },
  )
})

test('parent history keeps the backend pagination total', () => {
  const response = historyResponse({
    pagination: { current_page: 2, last_page: 4, per_page: 20, total: 63 },
  })

  assert.equal(getParentHistoryTotal(response), 63)
  assert.deepEqual(response.pagination, {
    current_page: 2,
    last_page: 4,
    per_page: 20,
    total: 63,
  })
})

test('classifyParentApiStatus maps 401, 403, 404, and other failures', () => {
  assert.equal(classifyParentApiStatus(401), 'unauthorized')
  assert.equal(classifyParentApiStatus(403), 'forbidden')
  assert.equal(classifyParentApiStatus(404), 'not-found')
  assert.equal(classifyParentApiStatus(422), 'error')
  assert.equal(classifyParentApiStatus(500), 'error')
  assert.equal(classifyParentApiStatus(null), 'error')
})
