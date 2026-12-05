import { useState } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
import {
  Alert,
  EmptyState,
  ErrorState,
} from '../../../components/ui/Feedback'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import { useStudentParents } from '../hooks/useStudentParents'
import {
  getParentInitials,
  getParentsLoadErrorCopy,
  getRelationshipTypeLabel,
} from '../parent-utils'
import type { ParentRecord } from '../types'
import { AddParentMethodDialog } from './AddParentMethodDialog'
import { CreateParentAndLinkForm } from './CreateParentAndLinkForm'
import { EditParentRelationshipForm } from './EditParentRelationshipForm'
import { LinkParentForm } from './LinkParentForm'
import { UnlinkParentDialog } from './UnlinkParentDialog'

interface StudentParentsSectionProps {
  studentId: number
  canManage: boolean
}

type ParentDialog =
  | { type: 'choose' }
  | { type: 'link' }
  | { type: 'create' }
  | { type: 'edit'; parent: ParentRecord }
  | { type: 'unlink'; parent: ParentRecord }
  | null

interface FeedbackMessage {
  tone: 'success' | 'warning'
  message: string
}

export function StudentParentsSection({
  studentId,
  canManage,
}: StudentParentsSectionProps) {
  const {
    parents,
    errorKind,
    errorMessage,
    isLoading,
    retry,
  } = useStudentParents({ studentId, enabled: canManage })
  const [dialog, setDialog] = useState<ParentDialog>(null)
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null)

  if (!canManage) {
    return null
  }

  const linkedParentProfileIds =
    parents?.map((parent) => parent.parent_profile_id) ?? []
  const canAddParent = !isLoading && !errorKind
  const errorCopy = errorKind ? getParentsLoadErrorCopy(errorKind) : null

  const columns: TableColumn<ParentRecord>[] = [
    {
      key: 'parent',
      header: 'Parent',
      render: (parent) => (
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary"
          >
            {getParentInitials(parent.full_name)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">
              {parent.full_name}
            </p>
            <p className="mt-1 truncate text-xs text-muted">{parent.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      render: (parent) => (
        <div className="max-w-56 whitespace-normal">
          <p className="text-muted">{parent.phone ?? 'No phone number'}</p>
          {parent.occupation && (
            <p className="mt-1 text-xs text-muted">{parent.occupation}</p>
          )}
          {parent.address && (
            <p className="mt-1 text-xs text-muted">{parent.address}</p>
          )}
        </div>
      ),
    },
    {
      key: 'relationship',
      header: 'Relationship',
      render: (parent) => (
        <div className="flex flex-col items-start gap-1.5">
          <Badge dot={false} variant="info">
            {getRelationshipTypeLabel(
              parent.student_relationship?.relationship_type,
            )}
          </Badge>
          {parent.student_relationship?.is_primary ? (
            <Badge dot={false} variant="success">
              Primary guardian
            </Badge>
          ) : (
            <span className="text-xs text-muted">Not primary</span>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'whitespace-nowrap',
      render: (parent) => (
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            type="button"
            variant="ghost"
            onClick={() => {
              setFeedback(null)
              setDialog({ type: 'edit', parent })
            }}
          >
            Edit
          </Button>
          <Button
            className="text-danger-600 hover:text-danger-700"
            size="sm"
            type="button"
            variant="ghost"
            onClick={() => {
              setFeedback(null)
              setDialog({ type: 'unlink', parent })
            }}
          >
            Unlink
          </Button>
        </div>
      ),
    },
  ]

  function openAddParentDialog(): void {
    setFeedback(null)
    setDialog({ type: 'choose' })
  }

  function handleSaved(message: string): void {
    setFeedback({ tone: 'success', message })
    setDialog(null)
    retry()
  }

  function handleMissing(message: string): void {
    setFeedback({ tone: 'warning', message })
    setDialog(null)
    retry()
  }

  return (
    <>
      <Card
        aria-label="Parents and guardians"
        className="mt-5 overflow-hidden"
      >
        <div className="flex flex-col gap-4 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h2 className="text-lg font-semibold text-ink">
              Parents and guardians
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted">
              Link an existing parent account or create a new parent account for
              this student.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {parents && (
              <Badge dot={false} variant="neutral">
                {parents.length} linked
              </Badge>
            )}
            {canAddParent && (
              <Button type="button" onClick={openAddParentDialog}>
                Add parent
              </Button>
            )}
          </div>
        </div>

        {feedback && (
          <div className="px-5 pt-4 sm:px-6">
            <Alert tone={feedback.tone}>{feedback.message}</Alert>
          </div>
        )}

        {isLoading ? (
          <TableSkeleton columns={3} rows={3} />
        ) : errorKind && errorCopy ? (
          <div className="p-5">
            <ErrorState
              description={errorMessage ?? errorCopy.description}
              onRetry={retry}
              title={errorCopy.title}
            />
          </div>
        ) : parents && parents.length === 0 ? (
          <EmptyState
            action={
              <Button type="button" onClick={openAddParentDialog}>
                Add parent
              </Button>
            }
            description="Link an existing parent or guardian account, or create a new parent account, to manage contact and primary-guardian information for this student."
            title="No parents linked"
          />
        ) : parents ? (
          <DataTable
            caption="Parents and guardians"
            columns={columns}
            getRowKey={(parent) => parent.parent_profile_id}
            rows={parents}
          />
        ) : null}
      </Card>

      {dialog?.type === 'choose' && (
        <AddParentMethodDialog
          onCancel={() => setDialog(null)}
          onSelectExisting={() => setDialog({ type: 'link' })}
          onSelectNew={() => setDialog({ type: 'create' })}
        />
      )}

      {dialog?.type === 'link' && (
        <LinkParentForm
          linkedParentProfileIds={linkedParentProfileIds}
          studentId={studentId}
          onCancel={() => setDialog(null)}
          onSaved={handleSaved}
        />
      )}

      {dialog?.type === 'create' && (
        <CreateParentAndLinkForm
          studentId={studentId}
          onCancel={() => setDialog(null)}
          onSaved={handleSaved}
        />
      )}

      {dialog?.type === 'edit' && (
        <EditParentRelationshipForm
          parent={dialog.parent}
          studentId={studentId}
          onCancel={() => setDialog(null)}
          onMissing={handleMissing}
          onSaved={handleSaved}
        />
      )}

      {dialog?.type === 'unlink' && (
        <UnlinkParentDialog
          parent={dialog.parent}
          studentId={studentId}
          onCancel={() => setDialog(null)}
          onMissing={handleMissing}
          onUnlinked={handleSaved}
        />
      )}
    </>
  )
}
