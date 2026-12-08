import assert from 'node:assert/strict'
import test from 'node:test'

import {
  buildParentFeeStructuresKey,
  buildParentFeeStructuresPath,
  buildParentInvoicesKey,
  buildParentInvoicesPath,
  buildParentInvoiceKey,
  buildParentInvoicePath,
  buildParentOutstandingBalanceKey,
  buildParentOutstandingBalancePath,
  buildParentPaymentsKey,
  buildParentPaymentsPath,
  effectiveStatusVariant,
  formatMoney,
  invoiceStatusVariant,
  isParentFeeStructuresEmpty,
  isParentInvoicesEmpty,
  isParentPaymentsEmpty,
  toOutstandingBalanceDisplay,
} from '../src/features/parent-portal/utils.ts'
import type {
  ParentFeeStructure,
  ParentInvoice,
  ParentInvoicePage,
  ParentPayment,
  ParentPaymentPage,
} from '../src/features/parent-portal/types.ts'

function feeStructure(
  overrides: Partial<ParentFeeStructure> = {},
): ParentFeeStructure {
  return {
    id: 1,
    name: 'Tuition Fee',
    academic_year: '2026-2027',
    term: 'Semester 1',
    amount: '100.00',
    currency: 'USD',
    due_date: '2027-01-15',
    status: 'active',
    class_group: { id: 5, name: 'Grade 9A', code: 'G9A' },
    ...overrides,
  }
}

function invoice(
  overrides: Partial<ParentInvoice> = {},
): ParentInvoice {
  return {
    id: 10,
    invoice_number: 'INV-001',
    fee_structure_name: 'Tuition Fee',
    class_group_name: 'Grade 9A',
    academic_year: '2026-2027',
    term: 'Semester 1',
    total_amount: '100.00',
    amount_paid: '0.00',
    outstanding_amount: '100.00',
    currency: 'USD',
    due_date: '2027-01-15',
    issued_at: '2026-09-01T08:00:00Z',
    status: 'unpaid',
    effective_status: 'unpaid',
    is_overdue: false,
    ...overrides,
  }
}

function payment(
  overrides: Partial<ParentPayment> = {},
): ParentPayment {
  return {
    id: 100,
    invoice_id: 10,
    invoice_number: 'INV-001',
    amount: '50.00',
    currency: 'USD',
    paid_at: '2026-10-01T10:00:00Z',
    method: 'cash',
    reference: 'ref-123',
    ...overrides,
  }
}

test('finance paths target parent-scoped endpoints', () => {
  assert.equal(
    buildParentFeeStructuresPath(7, 1, 20),
    'parent/me/students/7/fee-structures?page=1&per_page=20',
  )
  assert.equal(
    buildParentInvoicesPath(7, 2, 50),
    'parent/me/students/7/invoices?page=2&per_page=50',
  )
  assert.equal(
    buildParentInvoicePath(7, 42),
    'parent/me/students/7/invoices/42',
  )
  assert.equal(
    buildParentPaymentsPath(7, 1, 20),
    'parent/me/students/7/payments?page=1&per_page=20',
  )
  assert.equal(
    buildParentOutstandingBalancePath(7),
    'parent/me/students/7/outstanding-balance',
  )
})

test('finance keys change with child, page, and retry', () => {
  const baseFee = buildParentFeeStructuresKey(7, 1, 20, 0)
  assert.notEqual(baseFee, buildParentFeeStructuresKey(8, 1, 20, 0))
  assert.notEqual(baseFee, buildParentFeeStructuresKey(7, 2, 20, 0))
  assert.equal(baseFee, buildParentFeeStructuresKey(7, 1, 20, 0))

  const baseInv = buildParentInvoicesKey(7, 1, 20, 0)
  assert.notEqual(baseInv, buildParentInvoicesKey(8, 1, 20, 0))
  assert.notEqual(baseInv, buildParentInvoicesKey(7, 2, 20, 0))
  assert.equal(baseInv, buildParentInvoicesKey(7, 1, 20, 0))

  const basePay = buildParentPaymentsKey(7, 1, 20, 0)
  assert.notEqual(basePay, buildParentPaymentsKey(8, 1, 20, 0))
  assert.equal(basePay, buildParentPaymentsKey(7, 1, 20, 0))

  const baseBal = buildParentOutstandingBalanceKey(7, 0)
  assert.notEqual(baseBal, buildParentOutstandingBalanceKey(8, 0))
  assert.equal(baseBal, buildParentOutstandingBalanceKey(7, 0))

  const baseDetail = buildParentInvoiceKey(7, 42, 0)
  assert.notEqual(baseDetail, buildParentInvoiceKey(7, 43, 0))
  assert.equal(baseDetail, buildParentInvoiceKey(7, 42, 0))
})

test('empty helpers detect empty finance collections', () => {
  assert.equal(isParentFeeStructuresEmpty([]), true)
  assert.equal(isParentFeeStructuresEmpty([feeStructure()]), false)

  assert.equal(isParentInvoicesEmpty([]), true)
  assert.equal(isParentInvoicesEmpty([invoice()]), false)

  assert.equal(isParentPaymentsEmpty([]), true)
  assert.equal(isParentPaymentsEmpty([payment()]), false)
})

test('formatMoney formats currency correctly', () => {
  assert.equal(formatMoney('100.00', 'USD'), '$100.00')
  assert.equal(formatMoney('400.00', 'USD'), '$400.00')
  assert.equal(formatMoney('0.00', 'USD'), '$0.00')
  assert.equal(formatMoney(null, 'USD'), '—')
})

test('invoice status variants map correctly', () => {
  assert.equal(invoiceStatusVariant('paid'), 'success')
  assert.equal(invoiceStatusVariant('partially_paid'), 'warning')
  assert.equal(invoiceStatusVariant('overdue'), 'danger')
  assert.equal(invoiceStatusVariant('unpaid'), 'info')
  assert.equal(invoiceStatusVariant('draft'), 'neutral')
})

test('effective status variants map correctly', () => {
  assert.equal(effectiveStatusVariant('paid'), 'success')
  assert.equal(effectiveStatusVariant('overdue'), 'danger')
  assert.equal(effectiveStatusVariant('partially_paid'), 'warning')
  assert.equal(effectiveStatusVariant('unpaid'), 'neutral')
})

test('outstanding balance display distinguishes owed from paid', () => {
  const owed = toOutstandingBalanceDisplay('400.00')
  assert.equal(owed.value, '400.00')
  assert.equal(owed.label, 'Outstanding')
  assert.equal(owed.variant, 'negative')

  const paid = toOutstandingBalanceDisplay('0.00')
  assert.equal(paid.value, '0.00')
  assert.equal(paid.label, 'Paid')
  assert.equal(paid.variant, 'neutral')
})

test('paginated response types are structurally correct', () => {
  const feePage: ParentInvoicePage = {
    invoices: [invoice()],
    pagination: { current_page: 1, last_page: 1, per_page: 20, total: 1 },
  }
  assert.equal(feePage.invoices.length, 1)
  assert.equal(feePage.pagination.total, 1)

  const paymentPage: ParentPaymentPage = {
    payments: [payment()],
    pagination: { current_page: 1, last_page: 1, per_page: 20, total: 1 },
  }
  assert.equal(paymentPage.payments.length, 1)
  assert.equal(paymentPage.pagination.total, 1)
})
