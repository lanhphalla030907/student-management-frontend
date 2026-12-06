import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import {
  Alert,
  ErrorState,
  LoadingState,
} from '../../../components/ui/Feedback'
import { PageHeader } from '../../../components/ui/PageHeader'
import { CloseIcon } from '../../../components/ui/icons'
import {
  canManageAcademicProfile,
  canViewAcademicProfile,
} from '../../academic-profiles/academic-profile-utils'
import { StudentAcademicProfileSection } from '../../academic-profiles/components/StudentAcademicProfileSection'
import { useAuth } from '../../auth/useAuth'
import { StudentParentsSection } from '../../parents/components/StudentParentsSection'
import { StudentEmergencyContactsSection } from '../../emergency-contacts/components/StudentEmergencyContactsSection'
import { StudentAvatar } from '../components/StudentAvatar'
import { StudentProfileDetails } from '../components/StudentProfileDetails'
import { StudentProfileForm } from '../components/StudentProfileForm'
import { useStudent } from '../hooks/useStudent'

type TabType = 'profile' | 'academic' | 'parents' | 'emergency'

export function StudentDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const student = useStudent(id ?? '')
  
  const [isEditing, setIsEditing] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<TabType>('profile')

  if (!id) {
    return (
      <ErrorState
        description="A student identifier was not provided."
        title="Student could not be loaded"
      />
    )
  }

  if (student.isLoading) {
    return (
      <Card className="p-5">
        <LoadingState label="Loading student details…" />
      </Card>
    )
  }

  if (student.error) {
    return (
      <>
        <PageHeader
          eyebrow="People"
          title="Student details"
          actions={
            <Link
              className="inline-flex min-h-10 items-center rounded-control border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas"
              to="/students"
            >
              Back to students
            </Link>
          }
        />
        <Card className="p-5">
          <ErrorState
            description={student.error}
            onRetry={student.retry}
            title="Student details could not be loaded"
          />
        </Card>
      </>
    )
  }

  if (!student.data) {
    return null
  }

  const canManage = user?.role === 'admin'
  const canViewAcademic = canViewAcademicProfile(user?.role ?? null)
  const canManageAcademic = canManageAcademicProfile(user?.role ?? null)

  return (
    <>
      <PageHeader
        eyebrow="People"
        title="Student Profile"
        description={`Viewing detailed record for ${student.data.name}.`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {canManage && (
              <Link
                className="inline-flex min-h-10 items-center justify-center rounded-control border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas"
                to={`/students/${student.data.id}/grades`}
              >
                View Grades
              </Link>
            )}
            <Link
              className="inline-flex min-h-10 items-center justify-center rounded-control border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas"
              to="/students"
            >
              Back to students
            </Link>
          </div>
        }
      />

      {feedback && (
        <Alert className="mb-6 flex items-center justify-between gap-3" tone="success">
          <span>{feedback}</span>
          <button
            aria-label="Dismiss notification"
            className="shrink-0 rounded-control p-1 text-success-700 transition-colors hover:bg-success-100"
            type="button"
            onClick={() => setFeedback(null)}
          >
            <CloseIcon className="size-4" />
          </button>
        </Alert>
      )}

      {/* --- Profile Header Banner --- */}
      <Card className="mb-6 overflow-hidden border-line/50 bg-gradient-to-r from-canvas/40 to-surface p-6 sm:p-8">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
          <div className="shrink-0">
            <StudentAvatar
              name={student.data.name}
              photoUrl={student.data.photo_url}
            />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">
              {student.data.name}
            </h2>
            <p className="mt-1 break-all text-base text-muted">
              {student.data.email}
            </p>
            
            <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-sm sm:justify-start">
              {student.data.student_code && (
                <div className="flex items-center gap-1.5 rounded-md bg-ink/5 px-2.5 py-1 text-ink">
                  <span className="font-semibold uppercase tracking-wider text-muted text-xs">ID:</span>
                  <span className="font-mono font-medium">{student.data.student_code}</span>
                </div>
              )}
              <div className="flex items-center gap-1.5 rounded-md bg-ink/5 px-2.5 py-1 text-ink">
                <span className="font-semibold uppercase tracking-wider text-muted text-xs">System ID:</span>
                <span className="font-mono font-medium">#{student.data.id}</span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* --- Tabs Navigation --- */}
      <div className="mb-6 border-b border-line">
        <nav aria-label="Student profile tabs" className="-mb-px flex space-x-6 overflow-x-auto">
          <button
            type="button"
            onClick={() => { setActiveTab('profile'); setIsEditing(false) }}
            className={`whitespace-nowrap border-b-2 pb-3 text-sm font-medium transition-colors ${
              activeTab === 'profile'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted hover:border-line hover:text-ink'
            }`}
          >
            Profile Details
          </button>
          {canViewAcademic && (
            <button
              type="button"
              onClick={() => { setActiveTab('academic'); setIsEditing(false) }}
              className={`whitespace-nowrap border-b-2 pb-3 text-sm font-medium transition-colors ${
                activeTab === 'academic'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted hover:border-line hover:text-ink'
              }`}
            >
              Academic Information
            </button>
          )}
          {canManage && (
            <>
              <button
                type="button"
                onClick={() => setActiveTab('parents')}
                className={`whitespace-nowrap border-b-2 pb-3 text-sm font-medium transition-colors ${
                  activeTab === 'parents'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted hover:border-line hover:text-ink'
                }`}
              >
                Parents / Guardians
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('emergency')}
                className={`whitespace-nowrap border-b-2 pb-3 text-sm font-medium transition-colors ${
                  activeTab === 'emergency'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted hover:border-line hover:text-ink'
                }`}
              >
                Emergency Contacts
              </button>
            </>
          )}
        </nav>
      </div>

      {/* --- Tab Content --- */}
      <div className="min-h-[300px]">
        {activeTab === 'profile' && (
          <>
            {canManage && !isEditing && (
              <div className="mb-4 flex justify-end">
                <Button
                  type="button"
                  onClick={() => {
                    setFeedback(null)
                    setIsEditing(true)
                  }}
                >
                  Edit Profile
                </Button>
              </div>
            )}

            {isEditing ? (
              <StudentProfileForm
                student={student.data}
                onCancel={() => setIsEditing(false)}
                onSaved={(message) => {
                  setIsEditing(false)
                  setFeedback(message)
                  student.retry()
                }}
              />
            ) : (
              <StudentProfileDetails student={student.data} />
            )}
          </>
        )}

        {activeTab === 'academic' && canViewAcademic && (
          <StudentAcademicProfileSection
            canManage={canManageAcademic}
            enabled={canViewAcademic}
            studentId={student.data.id}
          />
        )}

        {activeTab === 'parents' && canManage && (
          <StudentParentsSection canManage studentId={student.data.id} />
        )}

        {activeTab === 'emergency' && canManage && (
          <StudentEmergencyContactsSection
            canManage
            studentId={student.data.id}
          />
        )}
      </div>
    </>
  )
}