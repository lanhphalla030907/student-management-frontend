import { Badge } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import { EmptyState, LoadingState } from '../../../components/ui/Feedback'
import { Pagination } from '../../../components/ui/Pagination'
import type { ParentFeeStructure } from '../types'
import {
  formatMoney,
  isParentFeeStructuresEmpty,
  type ParentApiErrorKind,
} from '../utils'
import { ParentErrorState } from './ParentErrorState'

interface ParentFeeStructuresProps {
  childName: string | null
  feeStructures: ParentFeeStructure[] | null
  pagination: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  } | null
  isLoading: boolean
  errorKind: ParentApiErrorKind | null
  errorMessage: string | null
  onRetry: () => void
  onPageChange: (page: number) => void
}

export function ParentFeeStructures({
  childName,
  feeStructures,
  pagination,
  isLoading,
  errorKind,
  errorMessage,
  onRetry,
  onPageChange,
}: ParentFeeStructuresProps) {
  return (
    <Card aria-label="Fee structures" className="mb-6 overflow-hidden">
      <div className="border-b border-line bg-canvas/30 px-4 py-4 sm:px-5">
        <h2 className="text-base font-bold text-ink">Fee Structures</h2>
        <p className="mt-1 text-sm text-muted">
          {childName
            ? `Fee structures referenced by ${childName}'s issued invoices.`
            : 'Choose a child to load their fee structures.'}
        </p>
      </div>

      <div className="p-4 sm:p-5">
        {!childName ? (
          <EmptyState
            title="No child selected"
            description="Select one of your linked children above to view their fee structures."
          />
        ) : isLoading ? (
          <LoadingState label="Loading fee structures…" />
        ) : errorKind ? (
          <ParentErrorState
            kind={errorKind}
            message={errorMessage}
            onRetry={onRetry}
            resource="fee-structures"
            childName={childName}
          />
        ) : feeStructures && !isParentFeeStructuresEmpty(feeStructures) ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              {feeStructures.map((feeStructure) => (
                <div key={feeStructure.id} className="rounded-xl border border-line bg-surface p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-ink">{feeStructure.name}</h3>
                      <p className="text-xs text-muted mt-0.5">
                        {feeStructure.academic_year} · {feeStructure.term}
                      </p>
                    </div>
                    <Badge variant={feeStructure.status === 'active' ? 'success' : 'neutral'}>
                      {feeStructure.status}
                    </Badge>
                  </div>
                  
                  <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted">Amount</p>
                      <p className="font-bold text-ink tabular-nums">
                        {formatMoney(feeStructure.amount, feeStructure.currency)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted">Due Date</p>
                      <p className="font-medium text-ink">{feeStructure.due_date}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted">Class Group</p>
                      <p className="font-medium text-ink">
                        {feeStructure.class_group.name} <span className="text-muted">({feeStructure.class_group.code})</span>
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {pagination && (
              <div className="mt-4 border-t border-line pt-4">
                <Pagination
                  currentPage={pagination.current_page}
                  lastPage={pagination.last_page}
                  perPage={pagination.per_page}
                  total={pagination.total}
                  onPageChange={onPageChange}
                  label="Fee structures pagination"
                />
              </div>
            )}
          </>
        ) : (
          <EmptyState
            title="No fee structures"
            description={
              childName
                ? `${childName} has no issued fee structures yet.`
                : 'Fee structures will appear once invoices are issued.'
            }
          />
        )}
      </div>
    </Card>
  )
}