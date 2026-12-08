import { useState } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
import { Alert, EmptyState, ErrorState } from '../../../components/ui/Feedback'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import {
  buildSetPrimaryEmergencyContactInput,
  getEmergencyContactApiError,
  getEmergencyContactErrorMessage,
  getEmergencyContactInitials,
  getEmergencyContactsLoadErrorCopy,
} from '../../emergency-contacts/emergency-contact-utils'
import { ParentDeleteEmergencyContactDialog } from './ParentDeleteEmergencyContactDialog'
import { ParentEmergencyContactForm } from './ParentEmergencyContactForm'
import { useParentEmergencyContacts } from '../hooks/useParentEmergencyContacts'
import {
  updateParentEmergencyContact,
} from '../parent-portal-api'
import type { EmergencyContact } from '../../emergency-contacts/types'

interface ParentEmergencyContactsSectionProps {
  studentId: number
}

type EmergencyContactDialog =
  | { type: 'create' }
  | { type: 'edit'; contact: EmergencyContact }
  | { type: 'delete'; contact: EmergencyContact }
  | null

interface FeedbackMessage {
  tone: 'success' | 'warning' | 'error'
  message: string
}

export function ParentEmergencyContactsSection({
  studentId,
}: ParentEmergencyContactsSectionProps) {
  const { contacts, errorKind, errorMessage, isLoading, retry } =
    useParentEmergencyContacts({ studentId, enabled: true })
  const [dialog, setDialog] = useState<EmergencyContactDialog>(null)
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null)
  const [primaryContactId, setPrimaryContactId] = useState<number | null>(null)

  const canAddContact = !isLoading && !errorKind
  const errorCopy = errorKind ? getEmergencyContactsLoadErrorCopy(errorKind) : null

  async function handleSetPrimary(contact: EmergencyContact): Promise<void> {
    if (primaryContactId !== null) {
      return
    }

    setFeedback(null)
    setPrimaryContactId(contact.id)

    try {
      await updateParentEmergencyContact(
        studentId,
        contact.id,
        buildSetPrimaryEmergencyContactInput(),
      )
      setFeedback({
        tone: 'success',
        message: `${contact.contact_name} is now the primary emergency contact.`,
      })
      retry()
    } catch (error) {
      if (getEmergencyContactApiError(error)?.status === 404) {
        setFeedback({
          tone: 'warning',
          message:
            'This emergency contact no longer exists. The list has been refreshed.',
        })
        retry()
        return
      }

      setFeedback({
        tone: 'error',
        message: getEmergencyContactErrorMessage(
          error,
          'The primary emergency contact could not be updated. Please try again.',
        ),
      })
    } finally {
      setPrimaryContactId(null)
    }
  }

  function openAddDialog(): void {
    setFeedback(null)
    setDialog({ type: 'create' })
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

  const columns: TableColumn<EmergencyContact>[] = [
    {
      key: 'contact',
      header: 'Contact',
      render: (contact) => (
        <div className="flex min-w-0 items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700"
          >
            {getEmergencyContactInitials(contact.contact_name)}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-semibold text-ink">{contact.contact_name}</p>
              {contact.is_primary && (
                <Badge tone="success" variant="soft">
                  Primary
                </Badge>
              )}
            </div>
            <p className="mt-1 text-sm text-muted">{contact.relationship}</p>
            {contact.address && (
              <p className="mt-2 text-sm text-ink/80">{contact.address}</p>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (contact) => (
        <div className="min-w-0">
          <p className="text-sm text-ink">{contact.phone}</p>
          {contact.alternative_phone && (
            <p className="mt-1 text-sm text-muted">
              Alt: {contact.alternative_phone}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (contact) => (
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            disabled={contact.is_primary || primaryContactId === contact.id}
            onClick={() => void handleSetPrimary(contact)}
            size="sm"
            variant="ghost"
          >
            {contact.is_primary ? 'Primary' : 'Set primary'}
          </Button>
          <Button
            onClick={() => {
              setFeedback(null)
              setDialog({ type: 'edit', contact })
            }}
            size="sm"
            variant="outline"
          >
            Edit
          </Button>
          <Button
            onClick={() => {
              setFeedback(null)
              setDialog({ type: 'delete', contact })
            }}
            size="sm"
            variant="danger"
          >
            Delete
          </Button>
        </div>
      ),
    },
  ]

  return (
    <Card aria-label="Emergency contacts" className="overflow-hidden">
      <div className="border-b border-line px-5 py-4 sm:px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <h3 className="text-lg font-semibold text-ink">Emergency Contacts</h3>
            <p className="mt-1 text-sm text-muted">
              Manage emergency contacts for this student.
            </p>
          </div>
          <Button
            disabled={!canAddContact}
            onClick={openAddDialog}
            type="button"
          >
            Add contact
          </Button>
        </div>
      </div>

      <div className="space-y-4 px-5 py-5 sm:px-6">
        {feedback && (
          <Alert
            tone={
              feedback.tone === 'success'
                ? 'success'
                : feedback.tone === 'warning'
                  ? 'warning'
                  : 'error'
            }
            title={
              feedback.tone === 'success'
                ? 'Emergency contacts updated'
                : feedback.tone === 'warning'
                  ? 'Emergency contacts refreshed'
                  : 'Emergency contacts update failed'
            }
          >
            {feedback.message}
          </Alert>
        )}

        {isLoading && <TableSkeleton columns={3} rows={2} />}

        {!isLoading && errorCopy && (
          <ErrorState
            description={errorCopy.description}
            onRetry={retry}
            title={errorCopy.title}
          />
        )}

        {!isLoading && !errorCopy && contacts?.length === 0 && (
          <EmptyState
            description="No emergency contacts are recorded for this student yet."
            title="No emergency contacts"
          />
        )}

        {!isLoading && !errorCopy && (contacts?.length ?? 0) > 0 && (
          <DataTable
            caption="Emergency contacts"
            columns={columns}
            rows={contacts ?? []}
            getRowKey={(contact) => contact.id}
          />
        )}
      </div>

      {dialog?.type === 'create' && (
        <ParentEmergencyContactForm
          onCancel={() => setDialog(null)}
          onMissing={(message) => handleMissing(message)}
          onSaved={handleSaved}
          studentId={studentId}
        />
      )}

      {dialog?.type === 'edit' && (
        <ParentEmergencyContactForm
          contact={dialog.contact}
          onCancel={() => setDialog(null)}
          onMissing={(message) => handleMissing(message)}
          onSaved={handleSaved}
          studentId={studentId}
        />
      )}

      {dialog?.type === 'delete' && (
        <ParentDeleteEmergencyContactDialog
          contact={dialog.contact}
          onCancel={() => setDialog(null)}
          onDeleted={(message) => {
            setFeedback({ tone: 'success', message })
            setDialog(null)
            retry()
          }}
          onMissing={(message) => handleMissing(message)}
          studentId={studentId}
        />
      )}
    </Card>
  )
}
