import assert from 'node:assert/strict'
import test from 'node:test'
import {
  DEFAULT_RELATIONSHIP_TYPE,
  RELATIONSHIP_TYPE_OPTIONS,
  buildLinkParentInput,
  buildParentSearchPath,
  buildParentSearchKey,
  buildStudentParentRelationshipPath,
  buildStudentParentsKey,
  buildStudentParentsPath,
  buildUpdateParentRelationshipInput,
  canSubmitParentLink,
  classifyParentRelationshipError,
  deriveStudentParentsView,
  getParentApiError,
  getParentFieldErrors,
  getParentInitials,
  getParentRelationshipErrorMessage,
  getParentSearchOptions,
  getParentsLoadErrorCopy,
  getParentsLoadErrorMessage,
  getRelationshipFormValues,
  getRelationshipTypeLabel,
  isDuplicateRelationshipError,
  isLinkedParentProfile,
  isRelationshipType,
  isValidParentSelection,
} from '../src/features/parents/parent-utils.ts'
import type {
  ParentRecord,
  ParentRequestState,
} from '../src/features/parents/types.ts'

function parent(
  id: number,
  parentProfileId: number,
  overrides: Partial<ParentRecord> = {},
): ParentRecord {
  return {
    id,
    parent_profile_id: parentProfileId,
    full_name: 'Ada Lovelace',
    email: 'ada@example.com',
    phone: '555-0100',
    address: null,
    occupation: null,
    student_relationship: {
      relationship_type: 'mother',
      is_primary: false,
    },
    created_at: null,
    updated_at: null,
    ...overrides,
  }
}

test('relationship options match the backend supported values', () => {
  assert.deepEqual(
    RELATIONSHIP_TYPE_OPTIONS.map((option) => option.value),
    ['father', 'mother', 'guardian', 'other'],
  )
  assert.equal(DEFAULT_RELATIONSHIP_TYPE, 'guardian')
  assert.equal(isRelationshipType('mother'), true)
  assert.equal(isRelationshipType('sibling'), false)
})

test('relationship paths use the parent profile id and never the parent user id', () => {
  assert.equal(buildStudentParentsPath(42), 'students/42/parents')
  assert.equal(
    buildStudentParentRelationshipPath(42, 101),
    'students/42/parents/101',
  )

  const update = buildUpdateParentRelationshipInput('guardian', true)
  assert.deepEqual(Object.keys(update).sort(), [
    'is_primary',
    'relationship_type',
  ])
  assert.deepEqual(update, {
    relationship_type: 'guardian',
    is_primary: true,
  })
})

test('parent search path trims the search and sends pagination parameters', () => {
  assert.equal(
    buildParentSearchPath({ search: '  Ada Lovelace  ', page: 2, perPage: 25 }),
    'parents?page=2&per_page=25&search=Ada+Lovelace',
  )
  assert.equal(
    buildParentSearchPath({ search: '   ', page: 1, perPage: 10 }),
    'parents?page=1&per_page=10',
  )
})

test('request keys change after mutations so linked parents are refreshed', () => {
  const firstKey = buildStudentParentsKey(42, 0)
  assert.equal(firstKey, buildStudentParentsKey(42, 0))
  assert.notEqual(firstKey, buildStudentParentsKey(42, 1))
  assert.notEqual(firstKey, buildStudentParentsKey(43, 0))

  const search = { search: 'Ada', page: 1, perPage: 10 }
  assert.equal(buildParentSearchKey(search, 0), buildParentSearchKey(search, 0))
  assert.notEqual(buildParentSearchKey(search, 0), buildParentSearchKey(search, 1))
  assert.notEqual(
    buildParentSearchKey(search, 0),
    buildParentSearchKey({ ...search, page: 2 }, 0),
  )
})

test('a parent selection must include both a user id and a parent profile id', () => {
  assert.equal(isValidParentSelection(parent(12, 101)), true)
  assert.equal(isValidParentSelection(null), false)
  assert.equal(
    isValidParentSelection({
      ...parent(12, 101),
      parent_profile_id: 0,
    }),
    false,
  )
  assert.equal(
    isValidParentSelection({
      ...parent(12, 101),
      id: 0,
    }),
    false,
  )
})

test('link input uses the parent user id while update input omits identity fields', () => {
  const selected = parent(12, 101)

  assert.deepEqual(buildLinkParentInput(selected, 'father', true), {
    parent_user_id: 12,
    relationship_type: 'father',
    is_primary: true,
  })
  assert.equal(
    buildLinkParentInput(selected, 'father', true).parent_user_id,
    selected.id,
  )

  const update = buildUpdateParentRelationshipInput('other', false)
  assert.equal('parent_user_id' in update, false)
  assert.equal('parent_profile_id' in update, false)
  assert.equal('student_id' in update, false)
  assert.equal('user_id' in update, false)
  assert.equal('role' in update, false)
})

test('relationship form values preserve the current link and default safely', () => {
  const linked = parent(12, 101, {
    student_relationship: {
      relationship_type: 'father',
      is_primary: true,
    },
  })

  assert.deepEqual(getRelationshipFormValues(linked), {
    relationship_type: 'father',
    is_primary: true,
  })
  assert.deepEqual(getRelationshipFormValues(null), {
    relationship_type: 'guardian',
    is_primary: false,
  })
  assert.deepEqual(
    getRelationshipFormValues(parent(12, 101, { student_relationship: null })),
    {
      relationship_type: 'guardian',
      is_primary: false,
    },
  )
})

test('parent search options mark already-linked parent profiles', () => {
  const linked = parent(12, 101)
  const unlinked = parent(13, 102)

  assert.deepEqual(
    getParentSearchOptions([linked, unlinked], [101]).map((option) => ({
      id: option.parent.id,
      isLinked: option.isLinked,
    })),
    [
      { id: 12, isLinked: true },
      { id: 13, isLinked: false },
    ],
  )
  assert.equal(isLinkedParentProfile(linked, [101]), true)
  assert.equal(isLinkedParentProfile(linked, []), false)
})

test('duplicate relationship errors are identified without treating other 422s as duplicates', () => {
  const duplicate = {
    status: 422,
    message:
      'This parent is already linked to the selected student.',
    validationErrors: {
      parent_user_id: [
        'This parent is already linked to the selected student.',
      ],
    },
  }
  const invalidRelationshipType = {
    status: 422,
    message: 'The relationship type field is required.',
    validationErrors: {
      relationship_type: ['The relationship type field is required.'],
    },
  }

  assert.equal(isDuplicateRelationshipError(duplicate), true)
  assert.equal(isDuplicateRelationshipError(invalidRelationshipType), false)
  assert.equal(isDuplicateRelationshipError({ status: 500 }), false)
})

test('parent error classification covers authorization, missing, and validation responses', () => {
  assert.equal(classifyParentRelationshipError(401), 'unauthorized')
  assert.equal(classifyParentRelationshipError(403), 'forbidden')
  assert.equal(classifyParentRelationshipError(404), 'not-found')
  assert.equal(classifyParentRelationshipError(422), 'validation')
  assert.equal(classifyParentRelationshipError(500), 'error')
  assert.equal(classifyParentRelationshipError(null), 'error')

  assert.equal(
    getParentsLoadErrorCopy('forbidden').title,
    'Parent management access denied',
  )
  assert.match(
    getParentsLoadErrorCopy('unauthorized').description,
    /Sign in again/,
  )
})

test('parent error messages are safe and status-specific', () => {
  assert.equal(
    getParentRelationshipErrorMessage(
      { status: 401, message: 'Unauthenticated.' },
      'fallback',
    ),
    'Your session has expired. Please sign in again.',
  )
  assert.match(
    getParentRelationshipErrorMessage(
      { status: 403, message: 'This action is unauthorized.' },
      'fallback',
    ),
    /Only administrators/,
  )
  assert.match(
    getParentRelationshipErrorMessage(
      { status: 404, message: 'Not found.' },
      'fallback',
    ),
    /could not be found/,
  )
  assert.equal(
    getParentRelationshipErrorMessage(
      {
        status: 422,
        message: 'Validation failed.',
        validationErrors: {
          parent_user_id: ['This parent is already linked.'],
        },
      },
      'fallback',
    ),
    'This parent is already linked.',
  )
  assert.equal(
    getParentRelationshipErrorMessage(
      { status: 500, message: 'Server error.' },
      'fallback',
    ),
    'Server error.',
  )
  assert.equal(
    getParentRelationshipErrorMessage(new Error('Network down.'), 'fallback'),
    'Network down.',
  )
  assert.equal(getParentRelationshipErrorMessage(null, 'fallback'), 'fallback')

  assert.match(
    getParentsLoadErrorMessage(
      { status: 404, message: 'Not found.' },
      'fallback',
    ),
    /student record could not be found/,
  )
  assert.match(
    getParentsLoadErrorMessage(
      { status: 422, message: 'Validation failed.' },
      'fallback',
    ),
    /parent list request was rejected/,
  )
  assert.equal(
    getParentsLoadErrorMessage(
      { status: 500, message: 'Server error.' },
      'fallback',
    ),
    'Server error.',
  )
})

test('parent API field errors are read without trusting arbitrary payloads', () => {
  assert.deepEqual(
    getParentFieldErrors({
      status: 422,
      validationErrors: {
        parent_user_id: ['Duplicate link.'],
        ignored: 'not-an-array',
      },
    }),
    { parent_user_id: ['Duplicate link.'] },
  )
  assert.deepEqual(getParentApiError({ status: '422' }), null)
  assert.deepEqual(getParentFieldErrors({ status: 500 }), {})
})

test('derived parent view handles loading, errors, empty lists, and success', () => {
  const key = 'student-parents:42'

  assert.deepEqual(deriveStudentParentsView(null, key, true), {
    parents: null,
    errorKind: null,
    errorMessage: null,
    isLoading: true,
  })
  assert.deepEqual(deriveStudentParentsView(null, key, false), {
    parents: null,
    errorKind: null,
    errorMessage: null,
    isLoading: false,
  })

  const errorState: ParentRequestState<ParentRecord[]> = {
    key,
    status: 'error',
    kind: 'forbidden',
    message: 'Only administrators can manage parent links.',
  }
  assert.deepEqual(deriveStudentParentsView(errorState, key, true), {
    parents: null,
    errorKind: 'forbidden',
    errorMessage: 'Only administrators can manage parent links.',
    isLoading: false,
  })

  const emptyState: ParentRequestState<ParentRecord[]> = {
    key,
    status: 'success',
    data: [],
  }
  assert.deepEqual(deriveStudentParentsView(emptyState, key, true), {
    parents: [],
    errorKind: null,
    errorMessage: null,
    isLoading: false,
  })

  const successState: ParentRequestState<ParentRecord[]> = {
    key,
    status: 'success',
    data: [parent(12, 101)],
  }
  assert.deepEqual(deriveStudentParentsView(successState, key, true), {
    parents: [parent(12, 101)],
    errorKind: null,
    errorMessage: null,
    isLoading: false,
  })
})

test('link submission is blocked while pending, without a parent, or for an existing link', () => {
  const selected = parent(12, 101)

  assert.equal(
    canSubmitParentLink({
      isSubmitting: false,
      selectedParent: selected,
      linkedParentProfileIds: [],
    }),
    true,
  )
  assert.equal(
    canSubmitParentLink({
      isSubmitting: true,
      selectedParent: selected,
      linkedParentProfileIds: [],
    }),
    false,
  )
  assert.equal(
    canSubmitParentLink({
      isSubmitting: false,
      selectedParent: null,
      linkedParentProfileIds: [],
    }),
    false,
  )
  assert.equal(
    canSubmitParentLink({
      isSubmitting: false,
      selectedParent: selected,
      linkedParentProfileIds: [101],
    }),
    false,
  )
})

test('relationship labels and parent initials are presentation-safe', () => {
  assert.equal(getRelationshipTypeLabel('father'), 'Father')
  assert.equal(getRelationshipTypeLabel('guardian'), 'Guardian')
  assert.equal(getRelationshipTypeLabel(null), 'Not set')
  assert.equal(getParentInitials('  Ada Lovelace  '), 'AL')
  assert.equal(getParentInitials(''), '')
})
