import { Card } from '../../../components/ui/Card'
import {
  getStudentGenderLabel,
  getStudentProfileFieldValue,
} from '../student-profile-utils'
import type { StudentDetail } from '../types'

interface StudentProfileDetailsProps {
  student: StudentDetail
}

interface DetailItemProps {
  label: string
  value: string | number
}

function DetailItem({ label, value }: DetailItemProps) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-muted">
        {label}
      </dt>
      <dd className="mt-1 break-words whitespace-pre-line text-sm text-ink">
        {value}
      </dd>
    </div>
  )
}

export function StudentProfileDetails({
  student,
}: StudentProfileDetailsProps) {
  return (
    <Card className="mb-6 p-5 sm:p-6">
      <section aria-labelledby="student-personal-heading">
        <h2
          className="text-sm font-semibold uppercase tracking-wide text-muted"
          id="student-personal-heading"
        >
          Personal information
        </h2>
        <dl className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <DetailItem
            label="Student code"
            value={getStudentProfileFieldValue(student.student_code)}
          />
          <DetailItem label="English full name" value={student.name} />
          <DetailItem
            label="Khmer full name"
            value={getStudentProfileFieldValue(student.khmer_name)}
          />
          <DetailItem
            label="Gender"
            value={getStudentGenderLabel(student.gender)}
          />
          <DetailItem
            label="Date of birth"
            value={getStudentProfileFieldValue(student.date_of_birth)}
          />
          <DetailItem
            label="Place of birth"
            value={getStudentProfileFieldValue(student.place_of_birth)}
          />
          <DetailItem
            label="Nationality"
            value={getStudentProfileFieldValue(student.nationality)}
          />
          <DetailItem
            label="Religion"
            value={getStudentProfileFieldValue(student.religion)}
          />
          {student.national_id_number !== undefined && (
            <DetailItem
              label="National ID / Birth certificate"
              value={getStudentProfileFieldValue(student.national_id_number)}
            />
          )}
        </dl>
      </section>

      <section
        aria-labelledby="student-contact-heading"
        className="mt-6 border-t border-line pt-6"
      >
        <h2
          className="text-sm font-semibold uppercase tracking-wide text-muted"
          id="student-contact-heading"
        >
          Contact information
        </h2>
        <dl className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <DetailItem label="Email" value={student.email} />
          <DetailItem
            label="Phone number"
            value={getStudentProfileFieldValue(student.phone)}
          />
          <DetailItem
            label="Current address"
            value={getStudentProfileFieldValue(student.current_address)}
          />
          <DetailItem
            label="Province / city"
            value={getStudentProfileFieldValue(student.province)}
          />
          <DetailItem
            label="District / khan"
            value={getStudentProfileFieldValue(student.district)}
          />
          <DetailItem
            label="Commune / sangkat"
            value={getStudentProfileFieldValue(student.commune)}
          />
          <DetailItem
            label="Village"
            value={getStudentProfileFieldValue(student.village)}
          />
          <DetailItem
            label="Street / house number"
            value={getStudentProfileFieldValue(student.street_address)}
          />
          <DetailItem
            label="Previous address"
            value={getStudentProfileFieldValue(student.previous_address)}
          />
        </dl>
      </section>

      <section
        aria-labelledby="student-record-heading"
        className="mt-6 border-t border-line pt-6"
      >
        <h2
          className="text-sm font-semibold uppercase tracking-wide text-muted"
          id="student-record-heading"
        >
          Record
        </h2>
        <dl className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <DetailItem label="Student ID" value={student.id} />
          <DetailItem
            label="Created by"
            value={
              student.created_by.name
                ? `${student.created_by.name}${
                    student.created_by.id !== null
                      ? ` (User #${student.created_by.id})`
                      : ''
                  }`
                : 'Not available'
            }
          />
        </dl>
      </section>
    </Card>
  )
}
