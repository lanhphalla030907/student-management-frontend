import { useCallback, useMemo, useState } from 'react'

import { Card } from '../../../components/ui/Card'
import { EmptyState, LoadingState } from '../../../components/ui/Feedback'
import { PageHeader } from '../../../components/ui/PageHeader'
import { ParentChildSelector } from '../components/ParentChildSelector'
import { ParentErrorState } from '../components/ParentErrorState'
import { ParentFeeStructures } from '../components/ParentFeeStructures'
import { ParentFinanceOverview } from '../components/ParentFinanceOverview'
import { ParentInvoices } from '../components/ParentInvoices'
import { ParentInvoiceDetail } from '../components/ParentInvoiceDetail'
import { ParentPayments } from '../components/ParentPayments'
import { useParentChildren } from '../hooks/useParentChildren'
import { useParentFeeStructures } from '../hooks/useParentFeeStructures'
import { useParentInvoices } from '../hooks/useParentInvoices'
import { useParentInvoice } from '../hooks/useParentInvoice'
import { useParentOutstandingBalance } from '../hooks/useParentOutstandingBalance'
import { useParentPayments } from '../hooks/useParentPayments'
import type { ParentChild } from '../types'
import { resolveParentChildSelection } from '../utils'

const DEFAULT_PER_PAGE = 20

export function ParentFinancePage() {
  const childrenState = useParentChildren()
  const [selectedChildId, setSelectedChildId] = useState<number | null>(null)
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<number | null>(
    null,
  )
  const [feeStructuresPage, setFeeStructuresPage] = useState(1)
  const [invoicesPage, setInvoicesPage] = useState(1)
  const [paymentsPage, setPaymentsPage] = useState(1)

  const children = childrenState.children ?? []
  const selectedChild = useMemo(
    () => resolveParentChildSelection(children, selectedChildId),
    [children, selectedChildId],
  )

  const selectedId = selectedChild?.id ?? null
  const childName = selectedChild?.name ?? null
  const queryEnabled = selectedChild !== null

  const balance = useParentOutstandingBalance({
    selectedChildId: selectedId,
    enabled: queryEnabled,
  })
  const feeStructures = useParentFeeStructures({
    selectedChildId: selectedId,
    page: feeStructuresPage,
    perPage: DEFAULT_PER_PAGE,
    enabled: queryEnabled,
  })
  const invoices = useParentInvoices({
    selectedChildId: selectedId,
    page: invoicesPage,
    perPage: DEFAULT_PER_PAGE,
    enabled: queryEnabled,
  })
  const payments = useParentPayments({
    selectedChildId: selectedId,
    page: paymentsPage,
    perPage: DEFAULT_PER_PAGE,
    enabled: queryEnabled,
  })

  const invoiceDetail = useParentInvoice({
    selectedChildId: selectedId,
    invoiceId: selectedInvoiceId,
    enabled: queryEnabled && selectedInvoiceId !== null,
  })

  const retryChildren = childrenState.retry

  const handleSelectChild = useCallback((child: ParentChild) => {
    setSelectedChildId(child.id)
    setSelectedInvoiceId(null)
    setFeeStructuresPage(1)
    setInvoicesPage(1)
    setPaymentsPage(1)
  }, [])

  const handleSelectInvoice = useCallback((invoiceId: number) => {
    setSelectedInvoiceId(invoiceId)
  }, [])

  const handleBackToInvoices = useCallback(() => {
    setSelectedInvoiceId(null)
  }, [])

  const handleRetryBalance = useCallback(() => {
    balance.retry()
    if (balance.errorKind === 'not-found') {
      retryChildren()
    }
  }, [balance.errorKind, balance.retry, retryChildren])

  const handleRetryFeeStructures = useCallback(() => {
    feeStructures.retry()
    if (feeStructures.errorKind === 'not-found') {
      retryChildren()
    }
  }, [feeStructures.errorKind, feeStructures.retry, retryChildren])

  const handleRetryInvoices = useCallback(() => {
    invoices.retry()
    if (invoices.errorKind === 'not-found') {
      retryChildren()
    }
  }, [invoices.errorKind, invoices.retry, retryChildren])

  const handleRetryPayments = useCallback(() => {
    payments.retry()
    if (payments.errorKind === 'not-found') {
      retryChildren()
    }
  }, [payments.errorKind, payments.retry, retryChildren])

  const handleRetryInvoiceDetail = useCallback(() => {
    invoiceDetail.retry()
    if (invoiceDetail.errorKind === 'not-found') {
      retryChildren()
    }
  }, [invoiceDetail.errorKind, invoiceDetail.retry, retryChildren])

  return (
    <>
      <PageHeader
        eyebrow="Parent portal"
        title="Finance"
        description="View outstanding balances, fee structures, invoices, and payments for your linked children."
      />

      {childrenState.isLoading ? (
        <Card className="mb-6">
          <LoadingState label="Loading your linked children…" />
        </Card>
      ) : childrenState.errorKind ? (
        <Card className="mb-6 p-5">
          <ParentErrorState
            kind={childrenState.errorKind}
            message={childrenState.errorMessage}
            onRetry={retryChildren}
            resource="children"
          />
        </Card>
      ) : childrenState.children && childrenState.children.length === 0 ? (
        <Card className="mb-6">
          <EmptyState
            title="No linked children"
            description="Your account is not linked to any student records yet. Contact the school office if you expect to see a child here."
          />
        </Card>
      ) : (
        <>
          <ParentChildSelector
            linkedChildren={childrenState.children ?? []}
            selectedChild={selectedChild}
            onSelect={handleSelectChild}
          />

          {!selectedChild ? (
            <Card className="border-dashed p-8">
              <EmptyState
                title="Select a child"
                description="Choose one of your linked children above to view their finance information."
              />
            </Card>
          ) : selectedInvoiceId !== null ? (
            <ParentInvoiceDetail
              childName={childName}
              invoice={invoiceDetail.invoice}
              isLoading={invoiceDetail.isLoading}
              errorKind={invoiceDetail.errorKind}
              errorMessage={invoiceDetail.errorMessage}
              onRetry={handleRetryInvoiceDetail}
              onBack={handleBackToInvoices}
            />
          ) : (
            <>
              <ParentFinanceOverview
                childName={childName}
                balance={balance.balance}
                isLoading={balance.isLoading}
                errorKind={balance.errorKind}
                errorMessage={balance.errorMessage}
                onRetry={handleRetryBalance}
              />

              <ParentFeeStructures
                childName={childName}
                feeStructures={feeStructures.feeStructures}
                pagination={feeStructures.pagination}
                isLoading={feeStructures.isLoading}
                errorKind={feeStructures.errorKind}
                errorMessage={feeStructures.errorMessage}
                onRetry={handleRetryFeeStructures}
                onPageChange={setFeeStructuresPage}
              />

              <ParentInvoices
                childName={childName}
                invoices={invoices.invoices}
                pagination={invoices.pagination}
                isLoading={invoices.isLoading}
                errorKind={invoices.errorKind}
                errorMessage={invoices.errorMessage}
                onRetry={handleRetryInvoices}
                onPageChange={setInvoicesPage}
                onSelect={(invoice) => {
                  handleSelectInvoice(invoice.id)
                }}
              />

              <ParentPayments
                childName={childName}
                payments={payments.payments}
                pagination={payments.pagination}
                isLoading={payments.isLoading}
                errorKind={payments.errorKind}
                errorMessage={payments.errorMessage}
                onRetry={handleRetryPayments}
                onPageChange={setPaymentsPage}
              />
            </>
          )}
        </>
      )}
    </>
  )
}
