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
import {
  buildSetPrimaryEmergencyContactInput,
  getEmergencyContactApiError,
  getEmergencyContactErrorMessage,
  getEmergencyContactInitials,
  getEmergencyContactsLoadErrorCopy,
} from '../emergency-contact-utils'
import { updateStudentEmergencyContact } from '../emergency-contacts-api'
import { useStudentEmergencyContacts } from '../hooks/useStudentEmergencyContacts'
import type { EmergencyContact } from '../types'
import { DeleteEmergencyContactDialog } from './DeleteEmergencyContactDialog'
import { EmergencyContactForm } from './EmergencyContactForm'

interface StudentEmergencyContactsSectionProps {
  studentId: number
  canManage: boolean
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

export function StudentEmergencyContactsSection({
  studentId,
  canManage,
}: StudentEmergencyContactsSectionProps) {
  const { contacts, errorKind, errorMessage, isLoading, retry } =
    useStudentEmergencyContacts({ studentId, enabled: canManage })
  const [dialog, setDialog] = useState<EmergencyContactDialog>(null)
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null)
  const [primaryContactId, setPrimaryContactId] = useState<number | null>(null)

  if (!canManage) {
    return null
  }

  const canAddContact = !isLoading && !errorKind
  const errorCopy = errorKind ? getEmergencyContactsLoadErrorCopy(errorKind) : null

  async function handleSetPrimary(contact: EmergencyContact): Promise<void> {
    if (primaryContactId !== null) {
      return
    }

    setFeedback(null)
    setPrimaryContactId(contact.id)

    try {
      await updateStudentEmergencyContact(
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
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary"
          >
            {getEmergencyContactInitials(contact.contact_name)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">
              {contact.contact_name}
            </p>
            <p className="mt-1 truncate text-xs text-muted">
              {contact.relationship}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (contact) => (
        <div className="max-w-48 whitespace-normal">
          <p className="text-muted">{contact.phone}</p>
          {contact.alternative_phone && (
            <p className="mt-1 text-xs text-muted">
              Alt: {contact.alternative_phone}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'address',
      header: 'Address',
      render: (contact) => (
        <p className="max-w-56 whitespace-normal text-muted">
          {contact.address ?? 'Not provided'}
        </p>
      ),
    },
    {
      key: 'primary',
      header: 'Primary',
      render: (contact) =>
        contact.is_primary ? (
          <Badge dot={false} variant="success">
            Primary
          </Badge>
        ) : (
          <span className="text-xs text-muted">Not primary</span>
        ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'whitespace-nowrap',
      render: (contact) => (
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            type="button"
            variant="ghost"
            onClick={() => {
              setFeedback(null)
              setDialog({ type: 'edit', contact })
            }}
          >
            Edit
          </Button>
          {!contact.is_primary && (
            <Button
              disabled={primaryContactId !== null}
              loading={primaryContactId === contact.id}
              size="sm"
              type="button"
              variant="ghost"
              onClick={() => {
                void handleSetPrimary(contact)
              }}
            >
              Set primary
            </Button>
          )}
          <Button
            className="text-danger-600 hover:text-danger-700"
            size="sm"
            type="button"
            variant="ghost"
            onClick={() => {
              setFeedback(null)
              setDialog({ type: 'delete', contact })
            }}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ]

  return (
    <>
      <Card
        aria-label="Emergency contacts"
        className="mt-5 overflow-hidden"
      >
        <div className="flex flex-col gap-4 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h2 className="text-lg font-semibold text-ink">
              Emergency contacts
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted">
              People the school can contact if the student has an emergency.
              Only one contact can be primary.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {contacts && (
              <Badge dot={false} variant="neutral">
                {contacts.length}{' '}
                {contacts.length === 1 ? 'contact' : 'contacts'}
              </Badge>
            )}
            {canAddContact && (
              <Button type="button" onClick={openAddDialog}>
                Add contact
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
          <TableSkeleton columns={4} rows={3} />
        ) : errorKind && errorCopy ? (
          <div className="p-5">
            <ErrorState
              description={errorMessage ?? errorCopy.description}
              onRetry={retry}
              title={errorCopy.title}
            />
          </div>
        ) : contacts && contacts.length === 0 ? (
          <EmptyState
            action={
              <Button type="button" onClick={openAddDialog}>
                Add contact
              </Button>
            }
            description="Add at least one person the school can contact in an emergency."
            title="No emergency contacts"
          />
        ) : contacts ? (
          <DataTable
            caption="Emergency contacts"
            columns={columns}
            getRowKey={(contact) => contact.id}
            rows={contacts}
          />
        ) : null}
      </Card>

      {dialog?.type === 'create' && (
        <EmergencyContactForm
          studentId={studentId}
          onCancel={() => setDialog(null)}
          onSaved={handleSaved}
        />
      )}

      {dialog?.type === 'edit' && (
        <EmergencyContactForm
          contact={dialog.contact}
          studentId={studentId}
          onCancel={() => setDialog(null)}
          onMissing={handleMissing}
          onSaved={handleSaved}
        />
      )}

      {dialog?.type === 'delete' && (
        <DeleteEmergencyContactDialog
          contact={dialog.contact}
          studentId={studentId}
          onCancel={() => setDialog(null)}
          onDeleted={handleSaved}
          onMissing={handleMissing}
        />
      )}
    </>
  )
}
