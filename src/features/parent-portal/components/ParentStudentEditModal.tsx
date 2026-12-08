import { useCallback, useMemo, useState } from 'react'
import { ParentRelationshipModal } from '../../parents/components/ParentRelationshipModal'
import { ParentStudentForm } from './ParentStudentForm'
import { useParentStudent } from '../hooks/useParentStudent'
import { useParentStudentUpdate } from '../hooks/useParentStudentUpdate'
import type { ParentStudentCreateInput } from '../types'
import { LoadingState, ErrorState } from '../../../components/ui/Feedback'

interface ParentStudentEditModalProps {
  open: boolean
  studentId: number
  onClose: () => void
  onSaved: () => void
}

export function ParentStudentEditModal({
  open,
  studentId,
  onClose,
  onSaved,
}: ParentStudentEditModalProps) {
  const { update, isUpdating, errorKind, errorMessage } =
    useParentStudentUpdate()
  const {
    student,
    isLoading,
    error: fetchError,
    retry: retryFetch,
  } = useParentStudent(open && studentId > 0 ? studentId : null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})

  const initialValues = useMemo<Partial<ParentStudentCreateInput>>(() => {
    if (!student) return {}
    return {
      name: student.name ?? '',
      khmer_name: student.khmer_name ?? '',
      email: student.email ?? '',
      phone: student.phone ?? '',
      gender: student.gender ?? '',
      date_of_birth: student.date_of_birth ?? '',
      place_of_birth: student.place_of_birth ?? '',
      nationality: student.nationality ?? '',
      religion: student.religion ?? '',
      current_address: student.current_address ?? '',
      province: student.province ?? '',
      district: student.district ?? '',
      commune: student.commune ?? '',
      village: student.village ?? '',
      street_address: student.street_address ?? '',
      previous_address: student.previous_address ?? '',
    }
  }, [student])

  const handleSubmit = useCallback(
    async (formData: FormData) => {
      try {
        await update(studentId, formData as unknown as ParentStudentCreateInput)
        onSaved()
      } catch (error: unknown) {
        const apiError = error as {
          status?: number
          validationErrors?: Record<string, string[]>
          message?: string
        }
        setFieldErrors(apiError?.validationErrors ?? {})
      }
    },
    [studentId, update, onSaved],
  )

  return (
    <ParentRelationshipModal
      open={open}
      title="Edit Student Profile"
      subtitle="Update the student's personal details."
      onClose={onClose}
      disabled={isUpdating}
    >
      {isLoading ? (
        <LoadingState label="Loading student details…" />
      ) : fetchError ? (
        <div className="space-y-3">
          <ErrorState
            description={fetchError}
            onRetry={retryFetch}
            title="Student details could not be loaded"
          />
        </div>
      ) : (
        <ParentStudentForm
          initialValues={initialValues}
          isSubmitting={isUpdating}
          error={
            errorKind ? errorMessage ?? 'Unable to update student profile.' : null
          }
          fieldErrors={fieldErrors}
          onSubmit={handleSubmit}
          onResetError={() => setFieldErrors({})}
          submitLabel="Save changes"
        />
      )}
    </ParentRelationshipModal>
  )
}
