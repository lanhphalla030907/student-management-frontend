import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildCreateEmergencyContactInput,
  buildEmergencyContactsKey,
  buildSetPrimaryEmergencyContactInput,
  buildStudentEmergencyContactPath,
  buildStudentEmergencyContactsPath,
  buildUpdateEmergencyContactInput,
  canSubmitEmergencyContact,
  classifyEmergencyContactError,
  deriveEmergencyContactsView,
  getEmergencyContactApiError,
  getEmergencyContactErrorMessage,
  getEmergencyContactFieldError,
  getEmergencyContactFieldErrors,
  getEmergencyContactFormValues,
  getEmergencyContactInitials,
  getEmergencyContactsLoadErrorCopy,
  getEmergencyContactsLoadErrorMessage,
  getPrimaryEmergencyContact,
  isEmergencyContactFormValid,
  sortEmergencyContacts,
} from '../src/features/emergency-contacts/emergency-contact-utils.ts'
import type {
  EmergencyContact,
  EmergencyContactFormValues,
  EmergencyContactRequestState,
} from '../src/features/emergency-contacts/types.ts'

function contact(
  id: number,
  overrides: Partial<EmergencyContact> = {},
): EmergencyContact {
  return {
    id,
    student_id: 1,
    contact_name: `Contact ${id}`,
    relationship: 'Guardian',
    phone: `+855 12 000 00${id}`,
    alternative_phone: null,
    address: null,
    is_primary: false,
    created_at: null,
    updated_at: null,
    ...overrides,
  }
}

function formValues(
  overrides: Partial<EmergencyContactFormValues> = {},
): EmergencyContactFormValues {
  return {
    contact_name: ' Sokha Chan ',
    relationship: ' Mother ',
    phone: ' +855 12 345 678 ',
    alternative_phone: '  ',
    address: ' Phnom Penh ',
    is_primary: true,
    ...overrides,
  }
}

test('builds student emergency contact API paths', () => {
  assert.equal(
    buildStudentEmergencyContactsPath(42),
    'students/42/emergency-contacts',
  )
  assert.equal(
    buildStudentEmergencyContactPath(42, 7),
    'students/42/emergency-contacts/7',
  )
  assert.equal(
    buildStudentEmergencyContactPath('4/2', '7/1'),
    'students/4%2F2/emergency-contacts/7%2F1',
  )
})

test('builds a stable request key with the retry count', () => {
  assert.equal(
    buildEmergencyContactsKey(7, 0),
    JSON.stringify(['student-emergency-contacts', 7, 0]),
  )
  assert.notEqual(
    buildEmergencyContactsKey(7, 0),
    buildEmergencyContactsKey(7, 1),
  )
})

test('sorts the primary contact first without mutating the input', () => {
  const contacts = [
    contact(3),
    contact(1, { is_primary: true }),
    contact(2),
  ]

  const sorted = sortEmergencyContacts(contacts)

  assert.deepEqual(
    sorted.map((item) => item.id),
    [1, 2, 3],
  )
  assert.deepEqual(
    contacts.map((item) => item.id),
    [3, 1, 2],
  )
})

test('finds the primary contact when one exists', () => {
  assert.equal(
    getPrimaryEmergencyContact([
      contact(1),
      contact(2, { is_primary: true }),
    ])?.id,
    2,
  )
  assert.equal(getPrimaryEmergencyContact([contact(1)]), null)
})

test('derives contact initials from the contact name', () => {
  assert.equal(getEmergencyContactInitials(' Sokha Chan '), 'SC')
  assert.equal(getEmergencyContactInitials('Dara'), 'D')
  assert.equal(getEmergencyContactInitials(''), '')
})

test('maps a contact into editable form values', () => {
  assert.deepEqual(getEmergencyContactFormValues(null), {
    contact_name: '',
    relationship: '',
    phone: '',
    alternative_phone: '',
    address: '',
    is_primary: false,
  })

  assert.deepEqual(
    getEmergencyContactFormValues(
      contact(5, {
        contact_name: 'Sokha Chan',
        relationship: 'Mother',
        phone: '+855 12 345 678',
        alternative_phone: '+855 98 765 432',
        address: 'Phnom Penh',
        is_primary: true,
      }),
    ),
    {
      contact_name: 'Sokha Chan',
      relationship: 'Mother',
      phone: '+855 12 345 678',
      alternative_phone: '+855 98 765 432',
      address: 'Phnom Penh',
      is_primary: true,
    },
  )
})

test('builds trimmed create and update payloads with null optional values', () => {
  const values = formValues()

  const expected = {
    contact_name: 'Sokha Chan',
    relationship: 'Mother',
    phone: '+855 12 345 678',
    alternative_phone: null,
    address: 'Phnom Penh',
    is_primary: true,
  }

  assert.deepEqual(buildCreateEmergencyContactInput(values), expected)
  assert.deepEqual(buildUpdateEmergencyContactInput(values), expected)
  assert.deepEqual(buildSetPrimaryEmergencyContactInput(), {
    is_primary: true,
  })
})

test('validates the required emergency contact fields', () => {
  assert.equal(isEmergencyContactFormValid(formValues()), true)
  assert.equal(
    isEmergencyContactFormValid(formValues({ contact_name: '   ' })),
    false,
  )
  assert.equal(
    isEmergencyContactFormValid(formValues({ relationship: '' })),
    false,
  )
  assert.equal(isEmergencyContactFormValid(formValues({ phone: ' ' })), false)
  assert.equal(
    canSubmitEmergencyContact({ isSubmitting: false, values: formValues() }),
    true,
  )
  assert.equal(
    canSubmitEmergencyContact({ isSubmitting: true, values: formValues() }),
    false,
  )
})

test('classifies emergency contact API errors by status', () => {
  assert.equal(classifyEmergencyContactError(401), 'unauthorized')
  assert.equal(classifyEmergencyContactError(403), 'forbidden')
  assert.equal(classifyEmergencyContactError(404), 'not-found')
  assert.equal(classifyEmergencyContactError(422), 'validation')
  assert.equal(classifyEmergencyContactError(500), 'error')
  assert.equal(classifyEmergencyContactError(undefined), 'error')
})

test('parses API errors and extracts field validation messages', () => {
  const error = {
    status: 422,
    message: 'The given data was invalid.',
    validationErrors: {
      contact_name: ['The contact name field is required.'],
      phone: ['The phone field is required.', 'The phone is invalid.'],
    },
  }

  assert.deepEqual(getEmergencyContactApiError(error), error)
  assert.equal(getEmergencyContactApiError(null), null)

  const fieldErrors = getEmergencyContactFieldErrors(error)
  assert.equal(
    getEmergencyContactFieldError(fieldErrors, 'contact_name'),
    'The contact name field is required.',
  )
  assert.equal(
    getEmergencyContactFieldError(fieldErrors, 'phone'),
    'The phone field is required. The phone is invalid.',
  )
  assert.equal(getEmergencyContactFieldError(fieldErrors, 'address'), undefined)
  assert.deepEqual(getEmergencyContactFieldErrors(null), {})
})

test('returns a useful error message for each API status', () => {
  assert.equal(
    getEmergencyContactErrorMessage({ status: 401 }, 'fallback'),
    'Your session has expired. Please sign in again.',
  )
  assert.equal(
    getEmergencyContactErrorMessage({ status: 403 }, 'fallback'),
    'Only administrators can manage emergency contacts.',
  )
  assert.equal(
    getEmergencyContactErrorMessage({ status: 404 }, 'fallback'),
    'The requested student or emergency contact could not be found. Refresh and try again.',
  )
  assert.equal(
    getEmergencyContactErrorMessage(
      {
        status: 422,
        validationErrors: { phone: ['The phone field is required.'] },
      },
      'fallback',
    ),
    'The phone field is required.',
  )
  assert.equal(
    getEmergencyContactErrorMessage(
      { status: 500, message: 'Server exploded' },
      'fallback',
    ),
    'Server exploded',
  )
  assert.equal(
    getEmergencyContactErrorMessage(new Error('Network down'), 'fallback'),
    'Network down',
  )
  assert.equal(getEmergencyContactErrorMessage(null, 'fallback'), 'fallback')
})

test('returns list-specific error messages and copy', () => {
  assert.equal(
    getEmergencyContactsLoadErrorMessage({ status: 404 }, 'fallback'),
    'The student record could not be found. Return to the student list and try again.',
  )
  assert.equal(
    getEmergencyContactsLoadErrorMessage({ status: 422 }, 'fallback'),
    'The emergency contact list request was rejected. Refresh the page and try again.',
  )
  assert.equal(
    getEmergencyContactsLoadErrorMessage(
      { status: 500, message: 'Server exploded' },
      'fallback',
    ),
    'Server exploded',
  )

  assert.equal(
    getEmergencyContactsLoadErrorCopy('forbidden').title,
    'Emergency contact access denied',
  )
  assert.equal(
    getEmergencyContactsLoadErrorCopy('not-found').title,
    'Student not found',
  )
  assert.equal(
    getEmergencyContactsLoadErrorCopy('error').title,
    'Emergency contacts could not be loaded',
  )
})

test('derives loading, success, and error views from request state', () => {
  assert.deepEqual(deriveEmergencyContactsView(null, 'key', false), {
    contacts: null,
    errorKind: null,
    errorMessage: null,
    isLoading: false,
  })
  assert.deepEqual(deriveEmergencyContactsView(null, 'key', true), {
    contacts: null,
    errorKind: null,
    errorMessage: null,
    isLoading: true,
  })

  const successState: EmergencyContactRequestState = {
    key: 'key',
    status: 'success',
    data: [contact(2), contact(1, { is_primary: true })],
  }
  const successView = deriveEmergencyContactsView(successState, 'key', true)
  assert.equal(successView.isLoading, false)
  assert.equal(successView.errorKind, null)
  assert.deepEqual(
    successView.contacts?.map((item) => item.id),
    [1, 2],
  )

  const errorState: EmergencyContactRequestState = {
    key: 'key',
    status: 'error',
    kind: 'forbidden',
    message: 'Nope',
  }
  assert.deepEqual(deriveEmergencyContactsView(errorState, 'key', true), {
    contacts: null,
    errorKind: 'forbidden',
    errorMessage: 'Nope',
    isLoading: false,
  })

  assert.equal(
    deriveEmergencyContactsView(successState, 'other-key', true).isLoading,
    true,
  )
})
