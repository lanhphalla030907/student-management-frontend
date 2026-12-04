import { type FormEvent, useMemo, useState } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
import { EmptyState, ErrorState } from '../../../components/ui/Feedback'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { Pagination } from '../../../components/ui/Pagination'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import { StudentAvatar } from '../../students/components/StudentAvatar'
import { useStudents } from '../../students/hooks/useStudents'
import type { Student } from '../../students/types'

const STUDENTS_PER_PAGE = 10

interface StudentSelectorProps {
  selectedStudent: Student | null
  onSelect: (student: Student) => void
}

export function StudentSelector({
  selectedStudent,
  onSelect,
}: StudentSelectorProps) {
  const [searchInput, setSearchInput] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)

  // Reuse the existing paginated student directory instead of loading every
  // student. The backend performs the search and enforces visibility.
  const { data, error, isLoading, retry } = useStudents({
    search: searchTerm,
    status: '',
    sortBy: 'name',
    sortOrder: 'asc',
    page,
    perPage: STUDENTS_PER_PAGE,
  })

  const columns = useMemo<TableColumn<Student>[]>(
    () => [
      {
        key: 'student',
        header: 'Student',
        render: (student) => (
          <div className="flex min-w-48 items-center gap-3">
            <StudentAvatar name={student.name} photoUrl={student.photo_url} />
            <span className="min-w-0">
              <span className="block truncate font-semibold text-ink">
                {student.name}
              </span>
              <span className="mt-1 block text-xs text-muted">
                Student #{student.id}
              </span>
            </span>
          </div>
        ),
      },
      {
        key: 'email',
        header: 'Email',
        render: (student) => (
          <span className="truncate text-muted">{student.email}</span>
        ),
      },
      {
        key: 'action',
        header: '',
        className: 'w-28',
        render: (student) => {
          const isSelected = selectedStudent?.id === student.id
          return (
            <Button
              aria-pressed={isSelected}
              size="sm"
              type="button"
              variant={isSelected ? 'primary' : 'secondary'}
              onClick={() => onSelect(student)}
            >
              {isSelected ? 'Selected' : 'Select'}
            </Button>
          )
        },
      },
    ],
    [onSelect, selectedStudent?.id],
  )

  function handleSearch(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    setSearchTerm(searchInput.trim())
    setPage(1)
  }

  function clearSearch(): void {
    setSearchInput('')
    setSearchTerm('')
    setPage(1)
  }

  const pagination = data?.pagination
  const hasSearch = searchTerm.length > 0

  return (
    <Card className="mb-6 overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-line/60 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div>
          <h2 className="text-sm font-bold text-ink">Select a student</h2>
          <p className="mt-1 text-xs text-muted">
            Search the student directory, then choose a student to review their
            attendance history.
          </p>
        </div>
        {data ? (
          <Badge variant="neutral">{data.pagination.total} matching</Badge>
        ) : null}
      </div>

      <form
        className="flex flex-col gap-3 border-b border-line/60 p-4 sm:flex-row sm:items-end sm:px-5"
        onSubmit={handleSearch}
      >
        <div className="flex-1">
          <FormField label="Search students" htmlFor="student-history-search">
            <Input
              autoComplete="off"
              id="student-history-search"
              name="search"
              placeholder="Name or email"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.currentTarget.value)}
            />
          </FormField>
        </div>
        <div className="flex gap-2">
          <Button type="submit">Search</Button>
          {(hasSearch || searchInput) && (
            <Button type="button" variant="secondary" onClick={clearSearch}>
              Clear
            </Button>
          )}
        </div>
      </form>

      {selectedStudent && (
        <div className="flex flex-wrap items-center gap-3 border-b border-line/60 bg-brand-50/60 px-4 py-3 text-sm sm:px-5">
          <StudentAvatar
            name={selectedStudent.name}
            photoUrl={selectedStudent.photo_url}
          />
          <div className="min-w-0">
            <p className="flex items-center gap-2 font-semibold text-ink">
              {selectedStudent.name}
              <Badge variant="info">Selected</Badge>
            </p>
            <p className="truncate text-xs text-muted">
              {selectedStudent.email} · Student #{selectedStudent.id}
            </p>
          </div>
        </div>
      )}

      {isLoading ? (
        <TableSkeleton columns={3} rows={5} />
      ) : error ? (
        <div className="p-5">
          <ErrorState
            title="Students could not be loaded"
            description={error}
            onRetry={retry}
          />
        </div>
      ) : data && data.students.length > 0 ? (
        <>
          <DataTable
            caption="Student search results"
            columns={columns}
            rows={data.students}
            getRowKey={(student) => student.id}
            rowClassName={(student) =>
              selectedStudent?.id === student.id ? 'bg-brand-50/70' : ''
            }
          />
          {pagination && pagination.last_page > 1 && (
            <Pagination
              currentPage={pagination.current_page}
              label="Student search pagination"
              lastPage={pagination.last_page}
              onPageChange={setPage}
              perPage={pagination.per_page}
              total={pagination.total}
            />
          )}
        </>
      ) : (
        <EmptyState
          title="No students found"
          description={
            hasSearch
              ? 'No students match your search. Try a different name or email.'
              : 'There are no students visible to your account.'
          }
          action={
            hasSearch ? (
              <Button type="button" variant="secondary" onClick={clearSearch}>
                Clear search
              </Button>
            ) : undefined
          }
        />
      )}
    </Card>
  )
}
