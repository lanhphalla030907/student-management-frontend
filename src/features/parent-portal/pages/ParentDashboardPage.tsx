import { useCallback, useEffect, useState } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../../components/ui/Feedback'
import { PageHeader } from '../../../components/ui/PageHeader'
import { ParentEmergencyContactsSection } from '../components/ParentEmergencyContactsSection'
import { ParentGuardiansSection } from '../components/ParentGuardiansSection'
import { ParentErrorState } from '../components/ParentErrorState'
import { ParentStudentEditModal } from '../components/ParentStudentEditModal'
import { getParentAcademicProfile } from '../parent-portal-api'
import { useParentChildren } from '../hooks/useParentChildren'
import { useParentStudent } from '../hooks/useParentStudent'
import type { ParentAcademicProfile, ParentChild, ParentStudentDetail } from '../types'
import { resolveParentChildSelection } from '../utils'
import {
  getStudentGenderLabel,
  getStudentProfileFieldValue,
} from '../../students/student-profile-utils'

/* =========================================================
   HELPER COMPONENTS
   ========================================================= */

function getInitials(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).map((p) => p.charAt(0)).join('').toUpperCase()
}

function getEnrollmentVariant(status: string | null): 'success' | 'info' | 'neutral' {
  switch (status) {
    case 'enrolled': return 'success'
    case 'completed': return 'info'
    default: return 'neutral'
  }
}

function DataRow({ label, value }: { label: string; value: React.ReactNode }) {
  if (!value || value === '—') return null
  return (
    <div className="flex flex-col gap-1 border-b border-line/40 pb-3 last:border-0">
      <dt className="text-[10px] font-bold uppercase tracking-widest text-muted">{label}</dt>
      <dd className="text-sm font-semibold text-ink">{value}</dd>
    </div>
  )
}

/* =========================================================
   THE ID CARD COMPONENT (Exact Photo Replica)
   ========================================================= */

function StudentIdBadge({ 
  student, 
  academicProfile 
}: { 
  student: ParentStudentDetail
  academicProfile: ParentAcademicProfile | null 
}) {
  const [photoFailed, setPhotoFailed] = useState(false)

  // Fake barcode using div widths
  const barcodeBars = [2, 4, 2, 8, 2, 6, 2, 4, 8, 2, 2, 6, 4, 2, 8, 2, 4, 2, 6, 2, 4, 8, 2, 2, 4]

  return (
    <div className="relative w-full max-w-[340px] overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-black/10 select-none">
      
      {/* --- TOP CURVED HEADER --- */}
      <div className="relative bg-[#0B2B5B] pb-16 pt-8 px-6 text-center text-white">
        {/* Decorative Top Pattern */}
        <div className="absolute top-0 left-0 right-0 h-4 flex justify-between px-4 opacity-50">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 2l3 9h9l-7 5 3 9-8-6-8 6 3-9-7-5h9z" /></svg>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" /></svg>
        </div>

        {/* School Crest */}
        <div className="mx-auto mb-2 flex h-16 w-14 items-center justify-center rounded-b-xl border-2 border-yellow-400 bg-[#0B2B5B] shadow-lg">
          <svg className="h-8 w-8 text-yellow-400" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>
        </div>

        <h2 className="text-xl font-black uppercase tracking-wide">BRIGHT FUTURES</h2>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-200">Elementary School</p>
        <div className="mt-1 flex justify-center gap-2 text-[8px] font-bold uppercase tracking-widest">
          <span className="text-blue-300">Learn</span>
          <span className="text-green-400">Grow</span>
          <span className="text-yellow-400">Shine</span>
        </div>

        {/* Curved SVG Bottom of Header */}
        <svg className="absolute bottom-0 left-0 w-full h-8 text-white" preserveAspectRatio="none" viewBox="0 0 100 100" fill="currentColor">
          <path d="M0,100 C30,0 70,0 100,100 Z" />
        </svg>
      </div>

      {/* --- PHOTO SECTION --- */}
      <div className="relative -mt-12 flex flex-col items-center px-6">
        <div className="relative rounded-2xl bg-white p-1 shadow-md">
          <div className="h-40 w-32 overflow-hidden rounded-xl border-4 border-yellow-400 bg-gray-100">
            {student.photo_url && !photoFailed ? (
              <img 
                src={student.photo_url} 
                alt={student.name} 
                className="h-full w-full object-cover"
                onError={() => setPhotoFailed(true)}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gray-200 text-3xl font-bold text-gray-400">
                {getInitials(student.name)}
              </div>
            )}
          </div>
          {/* Decorative floating icons */}
          <div className="absolute -left-6 top-4 text-yellow-400">
            <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3 9h9l-7 5 3 9-8-6-8 6 3-9-7-5h9z" /></svg>
          </div>
          <div className="absolute -right-6 top-12 text-blue-400">
            <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" /></svg>
          </div>
        </div>

        <h3 className="mt-3 text-2xl font-black uppercase text-[#0B2B5B] text-center leading-none tracking-tight">
          {student.name}
        </h3>
        
        <div className="mt-2 rounded-full bg-[#0B2B5B] px-4 py-1 text-xs font-bold text-white shadow-sm">
          {academicProfile?.current_classes?.[0]?.name ?? 'STUDENT'}
        </div>
      </div>

      {/* --- DETAILS ROWS --- */}
      <div className="mt-6 px-6 space-y-3">
        {/* Student ID */}
        <div className="flex items-center text-xs">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-600 mr-3">
            <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
          </div>
          <span className="w-24 font-bold uppercase tracking-wider text-gray-500">Student ID</span>
          <span className="font-bold text-[#0B2B5B]">: {student.student_code ?? '---'}</span>
        </div>

        {/* Teacher */}
        <div className="flex items-center text-xs">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-yellow-100 text-yellow-600 mr-3">
            <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z"/></svg>
          </div>
          <span className="w-24 font-bold uppercase tracking-wider text-gray-500">Teacher</span>
          <span className="font-bold text-[#0B2B5B]">: Mrs. Johnson</span>
        </div>

        {/* Classroom */}
        <div className="flex items-center text-xs">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-green-600 mr-3">
            <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z"/></svg>
          </div>
          <span className="w-24 font-bold uppercase tracking-wider text-gray-500">Classroom</span>
          <span className="font-bold text-[#0B2B5B]">: Room 203</span>
        </div>

        {/* School Year */}
        <div className="flex items-center text-xs">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-pink-100 text-pink-600 mr-3">
            <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/></svg>
          </div>
          <span className="w-24 font-bold uppercase tracking-wider text-gray-500">School Year</span>
          <span className="font-bold text-[#0B2B5B]">: {academicProfile?.current_academic_year?.name ?? '2025 - 2026'}</span>
        </div>
      </div>

      {/* --- FOOTER / BARCODE --- */}
      <div className="mt-6 flex items-center justify-between bg-[#0B2B5B] px-4 py-3">
        <div className="flex h-8 items-end gap-[1px] rounded bg-white px-2 py-1">
          {barcodeBars.map((w, i) => (
            <div key={i} className="bg-black h-full" style={{ width: `${w}px` }} />
          ))}
        </div>
        <div className="text-right">
          <p className="text-[9px] font-bold italic text-blue-200">Be Kind, Be</p>
          <p className="text-[9px] font-bold italic text-blue-200">Curious, Be You!</p>
        </div>
      </div>

    </div>
  )
}

/* =========================================================
   MAIN PAGE
   ========================================================= */

export function ParentDashboardPage() {
  const childrenState = useParentChildren()
  const [selectedChildId, setSelectedChildId] = useState<number | null>(null)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [academicProfile, setAcademicProfile] = useState<ParentAcademicProfile | null>(null)
  const [academicProfileLoading, setAcademicProfileLoading] = useState(false)
  const [academicProfileError, setAcademicProfileError] = useState<string | null>(null)

  const children = childrenState.children ?? []
  const selectedChild = resolveParentChildSelection(children, selectedChildId)
  
  const {
    student: selectedStudentDetail,
    isLoading: isDetailLoading,
    error: detailError,
    retry: retryDetail,
  } = useParentStudent(selectedChildId)

  useEffect(() => {
    if (!selectedChildId) {
      setAcademicProfile(null)
      setAcademicProfileError(null)
      setAcademicProfileLoading(false)
      return
    }
    const controller = new AbortController()
    setAcademicProfileLoading(true)
    setAcademicProfileError(null)
    void getParentAcademicProfile(selectedChildId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setAcademicProfile(data)
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setAcademicProfile(null)
          setAcademicProfileError(error instanceof Error ? error.message : 'Failed to load academic profile.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setAcademicProfileLoading(false)
      })
    return () => controller.abort()
  }, [selectedChildId])

  const handleEditSaved = useCallback(() => {
    setEditModalOpen(false)
    childrenState.retry()
    retryDetail()
  }, [childrenState, retryDetail, setEditModalOpen])

  // Set the first child as default if none is selected
  useEffect(() => {
    if (!selectedChildId && children.length > 0) {
      setSelectedChildId(children[0].id)
    }
  }, [children, selectedChildId])

  return (
    <>
      <PageHeader
        eyebrow="Parent portal"
        title="My children"
        description="View the students linked to your account and their current academic information."
      />

      {childrenState.isLoading ? (
        <Card className="mb-6"><LoadingState label="Loading your linked children…" /></Card>
      ) : childrenState.errorKind ? (
        <Card className="mb-6 p-5">
          <ParentErrorState
            kind={childrenState.errorKind}
            message={childrenState.errorMessage}
            onRetry={childrenState.retry}
            resource="children"
          />
        </Card>
      ) : children.length === 0 ? (
        <Card className="mb-6">
          <EmptyState
            description="Your account is not linked to any student records yet. Contact the school office if you expect to see a child here."
            title="No linked children"
          />
        </Card>
      ) : (
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* LEFT COLUMN: The ID Badge & Switcher */}
          <div className="w-full lg:w-[380px] shrink-0 flex flex-col items-center gap-6 sticky top-6">
            
            {selectedStudentDetail && (
              <StudentIdBadge 
                student={selectedStudentDetail} 
                academicProfile={academicProfile} 
              />
            )}

            <Button onClick={() => setEditModalOpen(true)} className="w-full max-w-[340px]" variant="secondary">
              Edit Profile Information
            </Button>

            {children.length > 1 && (
              <div className="w-full max-w-[340px] border-t border-line pt-6 mt-2">
                <label className="text-xs font-bold uppercase tracking-widest text-muted mb-2 block">
                  Switch Student
                </label>
                <select
                  value={selectedChild?.id ?? ''}
                  onChange={(e) => setSelectedChildId(Number(e.target.value))}
                  className="block w-full appearance-none rounded-xl border border-line bg-surface py-3 pl-4 pr-10 text-sm font-bold text-ink shadow-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {children.map((child) => (
                    <option key={child.id} value={child.id}>
                      {child.name} ({child.student_code ?? 'No ID'})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: The Data Details */}
          <div className="flex-1 w-full min-w-0">
            {isDetailLoading ? (
              <Card className="p-12"><LoadingState label="Loading student details…" /></Card>
            ) : detailError ? (
              <Card className="p-8"><ErrorState description={detailError} onRetry={retryDetail} title="Student details could not be loaded" /></Card>
            ) : selectedStudentDetail ? (
              <div className="space-y-8">
                
                {/* Personal Information */}
                <section>
                  <h3 className="text-lg font-bold text-ink mb-4 border-b border-line pb-2">Personal Information</h3>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                    <DataRow label="English Full Name" value={selectedStudentDetail.name} />
                    <DataRow label="Khmer Full Name" value={getStudentProfileFieldValue(selectedStudentDetail.khmer_name)} />
                    <DataRow label="Gender" value={getStudentGenderLabel(selectedStudentDetail.gender)} />
                    <DataRow label="Date of Birth" value={getStudentProfileFieldValue(selectedStudentDetail.date_of_birth)} />
                    <DataRow label="Place of Birth" value={getStudentProfileFieldValue(selectedStudentDetail.place_of_birth)} />
                    <DataRow label="Nationality" value={getStudentProfileFieldValue(selectedStudentDetail.nationality)} />
                    <DataRow label="Religion" value={getStudentProfileFieldValue(selectedStudentDetail.religion)} />
                    <DataRow label="National ID / Birth Certificate" value={getStudentProfileFieldValue(selectedStudentDetail.national_id_number)} />
                  </dl>
                </section>

                {/* Contact Information */}
                <section>
                  <h3 className="text-lg font-bold text-ink mb-4 border-b border-line pb-2">Contact Information</h3>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                    <DataRow label="Email Address" value={selectedStudentDetail.email ?? '—'} />
                    <DataRow label="Phone Number" value={getStudentProfileFieldValue(selectedStudentDetail.phone)} />
                  </dl>
                </section>

                {/* Address Information */}
                <section>
                  <h3 className="text-lg font-bold text-ink mb-4 border-b border-line pb-2">Address Information</h3>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                    <DataRow label="Current Address" value={getStudentProfileFieldValue(selectedStudentDetail.current_address)} />
                    <DataRow label="Province" value={getStudentProfileFieldValue(selectedStudentDetail.province)} />
                    <DataRow label="District" value={getStudentProfileFieldValue(selectedStudentDetail.district)} />
                    <DataRow label="Commune" value={getStudentProfileFieldValue(selectedStudentDetail.commune)} />
                    <DataRow label="Village" value={getStudentProfileFieldValue(selectedStudentDetail.village)} />
                    <DataRow label="Street / House Number" value={getStudentProfileFieldValue(selectedStudentDetail.street_address)} />
                  </dl>
                </section>

                {/* Emergency Contacts */}
                <ParentEmergencyContactsSection
                  studentId={selectedStudentDetail.id}
                />

                {/* Guardians */}
                <ParentGuardiansSection
                  studentId={selectedStudentDetail.id}
                />
              </div>
            ) : null}
          </div>
        </div>
      )}

      <ParentStudentEditModal
        open={editModalOpen}
        studentId={selectedChild?.id ?? 0}
        onClose={() => setEditModalOpen(false)}
        onSaved={handleEditSaved}
      />
    </>
  )
}