import { useState } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Alert, EmptyState, ErrorState } from '../../../components/ui/Feedback'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import {
  getEmergencyContactApiError,
  getEmergencyContactErrorMessage,
} from '../../emergency-contacts/emergency-contact-utils'
import { useParentGuardians } from '../hooks/useParentGuardians'
import { updateParentGuardian } from '../parent-portal-api'
import type { ParentGuardian } from '../types'

interface ParentGuardiansSectionProps {
  studentId: number
}

interface FeedbackMessage {
  tone: 'success' | 'warning' | 'error'
  message: string
}

export function ParentGuardiansSection({
  studentId,
}: ParentGuardiansSectionProps) {
  const {
    guardians,
    errorKind,
    errorMessage,
    isLoading,
    retry,
  } = useParentGuardians({ studentId, enabled: true })
  const [dialogOpen, setDialogOpen] = useState(false)
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const canAdd = !isLoading && !errorKind
  const errorCopy = errorKind ? getGuardiansLoadErrorCopy(errorKind) : null

  async function handleSave(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault()

    const form = event.currentTarget
    const formData = new FormData(form)

    const input: Record<string, string | null> = {}
    for (const [key, value] of formData.entries()) {
      if (value !== '') {
        input[key] = value as string
      } else {
        input[key] = null
      }
    }

    setIsSubmitting(true)
    setFeedback(null)

    try {
      await updateParentGuardian(studentId, input as never)
      setFeedback({
        tone: 'success',
        message: 'Your contact information has been updated.',
      })
      setDialogOpen(false)
      retry()
      form.reset()
    } catch (error) {
      if (getEmergencyContactApiError(error)?.status === 404) {
        setFeedback({
          tone: 'warning',
          message:
            'This student record could not be found. The list has been refreshed.',
        })
        retry()
        return
      }

      setFeedback({
        tone: 'error',
        message: getEmergencyContactErrorMessage(
          error,
          'Your contact information could not be updated. Please try again.',
        ),
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  function openEditDialog(): void {
    setFeedback(null)
    setDialogOpen(true)
  }

  function getRelationshipLabel(
    relationshipType: string | null | undefined,
  ): string {
    if (!relationshipType) {
      return 'Not set'
    }

    return relationshipType
      .charAt(0)
      .toUpperCase() + relationshipType.slice(1)
  }

  const columns = [
    {
      key: 'guardian',
      header: 'Guardian',
      render: (guardian: ParentGuardian) => (
        <div className="min-w-0">
          <p className="font-semibold text-ink">{guardian.full_name}</p>
          <p className="mt-1 text-sm text-muted">{guardian.email}</p>
          {guardian.phone && (
            <p className="mt-1 text-sm text-muted">{guardian.phone}</p>
          )}
        </div>
      ),
    },
    {
      key: 'relationship',
      header: 'Relationship',
      render: (guardian: ParentGuardian) => (
        <p className="text-sm text-ink">
          {getRelationshipLabel(guardian.relationship_type)}
        </p>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (guardian: ParentGuardian) => (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold bg-surface/50 text-muted border border-line/50">
          {guardian.is_primary ? 'Primary' : 'Secondary'}
        </span>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      render: (guardian: ParentGuardian) => (
        <div className="min-w-0">
          {guardian.address && (
            <p className="text-sm text-ink">{guardian.address}</p>
          )}
          {guardian.occupation && (
            <p className="mt-1 text-sm text-muted">{guardian.occupation}</p>
          )}
        </div>
      ),
    },
  ]

  return (
    <Card aria-label="Guardians" className="overflow-hidden">
      <div className="border-b border-line px-5 py-4 sm:px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <h3 className="text-lg font-semibold text-ink">Guardians</h3>
            <p className="mt-1 text-sm text-muted">
              Parents and guardians linked to this student.
            </p>
          </div>
          <Button
            disabled={!canAdd}
            onClick={openEditDialog}
            type="button"
          >
            Edit my contact info
          </Button>
        </div>
      </div>

      <div className="space-y-4 px-5 py-5 sm:px-6">
        {feedback && (
          <Alert
            tone={feedback.tone}
            title={
              feedback.tone === 'success'
                ? 'Contact information updated'
                : feedback.tone === 'warning'
                  ? 'Guardians refreshed'
                  : 'Update failed'
            }
          >
            {feedback.message}
          </Alert>
        )}

        {isLoading && <TableSkeleton columns={4} rows={2} />}

        {!isLoading && errorCopy && (
          <ErrorState
            description={errorCopy.description}
            onRetry={retry}
            title={errorCopy.title}
          />
        )}

        {!isLoading && !errorCopy && (guardians?.length ?? 0) === 0 && (
          <EmptyState
            description="No guardians are recorded for this student yet."
            title="No guardians"
          />
        )}

        {!isLoading && !errorCopy && (guardians?.length ?? 0) > 0 && (
          <table className="w-full text-sm text-ink border-collapse">
            <thead>
              <tr className="border-b border-line">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className="text-left pb-3 text-[10px] font-bold uppercase tracking-widest text-muted"
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {guardians.map((guardian) => (
                <tr
                  key={guardian.id}
                  className="border-b border-line/50 last:border-0"
                >
                  {columns.map((col) => (
                    <td key={col.key} className="py-4">
                      {col.render(guardian)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {dialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          role="dialog"
          aria-modal="true"
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <Card className="relative w-full max-w-md mx-4 p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-ink mb-4">
              Edit My Contact Information
            </h3>
            <p className="text-sm text-muted mb-6">
              Update your own contact details. Changes apply only to your
              linked parent profile.
            </p>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-ink block">
                    Full name
                  </label>
                  <input
                    name="full_name"
                    className="w-full rounded-control border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted"
                    disabled={isSubmitting}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-ink block">
                    Email address
                  </label>
                  <input
                    name="email"
                    type="email"
                    className="w-full rounded-control border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-ink block">
                  Phone number
                </label>
                <input
                  name="phone"
                  type="tel"
                  className="w-full rounded-control border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted"
                  disabled={isSubmitting}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-ink block">
                  Address
                </label>
                <input
                  name="address"
                  className="w-full rounded-control border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted"
                  disabled={isSubmitting}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-ink block">
                  Occupation
                </label>
                <input
                  name="occupation"
                  className="w-full rounded-control border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted"
                  disabled={isSubmitting}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4">
                <Button
                  disabled={isSubmitting}
                  onClick={() => setDialogOpen(false)}
                  type="button"
                  variant="outline"
                >
                  Cancel
                </Button>
                <Button
                  disabled={isSubmitting}
                  type="submit"
                >
                  {isSubmitting ? 'Saving…' : 'Save changes'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </Card>
  )
}

function getGuardiansLoadErrorCopy(kind: string): {
  title: string
  description: string
} {
  switch (kind) {
    case 'unauthorized':
      return {
        title: 'Your session has expired',
        description: 'Sign in again to view guardians.',
      }
    case 'forbidden':
      return {
        title: 'Guardians access denied',
        description:
          'You do not have permission to view guardians for this student.',
      }
    case 'not-found':
      return {
        title: 'Student not found',
        description:
          'This student record could not be found. Return to the student list and try again.',
      }
    case 'error':
    default:
      return {
        title: 'Guardians could not be loaded',
        description:
          'The linked guardian records could not be retrieved. Please try again.',
      }
  }
}
