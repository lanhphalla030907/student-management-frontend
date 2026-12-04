import { type FormEvent, useRef, useState } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import {
  Alert,
  EmptyState,
  LoadingState,
} from '../../../components/ui/Feedback'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { Pagination } from '../../../components/ui/Pagination'
import { Select } from '../../../components/ui/Select'
import {
  buildLinkParentInput,
  canSubmitParentLink,
  getParentFieldError,
  getParentFieldErrors,
  getParentInitials,
  getParentRelationshipErrorMessage,
  getParentSearchOptions,
  isLinkedParentProfile,
  isRelationshipType,
  isValidParentSelection,
  RELATIONSHIP_TYPE_OPTIONS,
  DEFAULT_RELATIONSHIP_TYPE,
} from '../parent-utils'
import { linkParentToStudent } from '../parents-api'
import { useParentSearch } from '../hooks/useParentSearch'
import type {
  ParentFieldErrors,
  ParentRecord,
  ParentSearchQuery,
  RelationshipType,
} from '../types'
import { ParentRelationshipModal } from './ParentRelationshipModal'

interface LinkParentFormProps {
  studentId: number
  linkedParentProfileIds: readonly number[]
  onCancel: () => void
  onSaved: (message: string) => void
}

const PARENT_SEARCH_PER_PAGE = 10

export function LinkParentForm({
  studentId,
  linkedParentProfileIds,
  onCancel,
  onSaved,
}: LinkParentFormProps) {
  const [searchInput, setSearchInput] = useState('')
  const [query, setQuery] = useState<ParentSearchQuery>({
    search: '',
    page: 1,
    perPage: PARENT_SEARCH_PER_PAGE,
  })
  const [selectedParent, setSelectedParent] = useState<ParentRecord | null>(
    null,
  )
  const [relationshipType, setRelationshipType] =
    useState<RelationshipType>(DEFAULT_RELATIONSHIP_TYPE)
  const [isPrimary, setIsPrimary] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<ParentFieldErrors>({})
  const submissionInProgress = useRef(false)
  const search = useParentSearch(query)

  function fieldError(field: string): string | undefined {
    return getParentFieldError(fieldErrors, field)
  }

  function handleSearch(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    setFormError(null)
    setFieldErrors({})
    setSelectedParent(null)
    setQuery((current) => ({
      ...current,
      search: searchInput.trim(),
      page: 1,
    }))
  }

  function handlePageChange(page: number): void {
    setQuery((current) => ({ ...current, page }))
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault()

    if (submissionInProgress.current) {
      return
    }

    setFormError(null)
    setFieldErrors({})

    if (!isValidParentSelection(selectedParent)) {
      const message = 'Search for and select an existing parent account.'
      setFieldErrors({ parent_user_id: [message] })
      setFormError(message)
      return
    }

    if (isLinkedParentProfile(selectedParent, linkedParentProfileIds)) {
      const message = 'This parent is already linked to the selected student.'
      setFieldErrors({ parent_user_id: [message] })
      setFormError(message)
      return
    }

    if (
      !canSubmitParentLink({
        isSubmitting,
        selectedParent,
        linkedParentProfileIds,
      })
    ) {
      return
    }

    submissionInProgress.current = true
    setIsSubmitting(true)

    try {
      await linkParentToStudent(
        studentId,
        buildLinkParentInput(selectedParent, relationshipType, isPrimary),
      )
      onSaved('Parent linked to student successfully.')
    } catch (error) {
      setFieldErrors(getParentFieldErrors(error))
      setFormError(
        getParentRelationshipErrorMessage(
          error,
          'The parent could not be linked to this student. Please try again.',
        ),
      )
    } finally {
      submissionInProgress.current = false
      setIsSubmitting(false)
    }
  }

  const parentOptions = getParentSearchOptions(
    search.parents ?? [],
    linkedParentProfileIds,
  )
  const hasSearch = Boolean(query.search)
  const selectedOption = selectedParent
    ? parentOptions.find(
        (option) =>
          option.parent.parent_profile_id ===
          selectedParent.parent_profile_id,
      )
    : null

  return (
    <ParentRelationshipModal
      disabled={isSubmitting}
      maxWidthClassName="max-w-2xl"
      open
      subtitle="Search the existing parent directory. A new parent account is never created here."
      title="Link an existing parent"
      onClose={onCancel}
    >
      {formError && (
        <Alert className="mb-4" tone="error">
          {formError}
        </Alert>
      )}

      <form
        className="flex flex-col gap-2 sm:flex-row sm:items-end"
        onSubmit={handleSearch}
      >
        <div className="flex-1">
          <FormField
            helperText="Search by parent name, email, or phone."
            htmlFor="link-parent-search"
            label="Search parent accounts"
          >
            <Input
              autoComplete="off"
              disabled={isSubmitting}
              id="link-parent-search"
              placeholder="Name, email, or phone"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.currentTarget.value)}
            />
          </FormField>
        </div>
        <Button
          className="w-full sm:w-auto"
          disabled={isSubmitting}
          type="submit"
          variant="secondary"
        >
          Search
        </Button>
      </form>

      <div className="mt-4">
        {search.errorKind ? (
          <Alert tone="error">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span>
                {search.errorMessage ??
                  'Parent accounts could not be searched. Please try again.'}
              </span>
              <Button
                disabled={isSubmitting}
                size="sm"
                type="button"
                variant="secondary"
                onClick={search.retry}
              >
                Retry
              </Button>
            </div>
          </Alert>
        ) : search.isLoading ? (
          <LoadingState label="Searching parent accounts…" />
        ) : parentOptions.length === 0 ? (
          <EmptyState
            title={hasSearch ? 'No matching parents found' : 'No parents found'}
            description={
              hasSearch
                ? 'Try a different name, email, or phone number.'
                : 'There are no existing parent accounts available to link.'
            }
          />
        ) : (
          <>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Select a parent account
              </p>
              <Badge dot={false} variant="neutral">
                {search.pagination?.total ?? parentOptions.length} result
                {(search.pagination?.total ?? parentOptions.length) === 1
                  ? ''
                  : 's'}
              </Badge>
            </div>
            <div
              aria-label="Parent account search results"
              className="space-y-2"
              role="radiogroup"
            >
              {parentOptions.map(({ parent, isLinked }) => {
                const isSelected =
                  selectedParent?.parent_profile_id ===
                  parent.parent_profile_id

                return (
                  <label
                    key={parent.parent_profile_id}
                    className={[
                      'flex items-start gap-3 rounded-control border px-3.5 py-3 transition',
                      isLinked
                        ? 'cursor-not-allowed border-line bg-canvas/60 opacity-70'
                        : 'cursor-pointer hover:border-primary/40 hover:bg-canvas/60',
                      isSelected
                        ? 'border-primary bg-brand-50/70'
                        : 'border-line bg-surface',
                    ].join(' ')}
                  >
                    <input
                      checked={isSelected}
                      className="mt-1 size-4 shrink-0 accent-primary"
                      disabled={isSubmitting || isLinked}
                      name="parent_user_id"
                      type="radio"
                      value={String(parent.id)}
                      onChange={() => {
                        setSelectedParent(parent)
                        setFormError(null)
                        setFieldErrors({})
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary"
                    >
                      {getParentInitials(parent.full_name)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-semibold text-ink">
                          {parent.full_name}
                        </span>
                        {isLinked ? (
                          <Badge dot={false} variant="neutral">
                            Already linked
                          </Badge>
                        ) : isSelected ? (
                          <Badge dot={false} variant="info">
                            Selected
                          </Badge>
                        ) : null}
                      </span>
                      <span className="mt-1 block truncate text-xs text-muted">
                        {parent.email}
                        {parent.phone ? ` · ${parent.phone}` : ''}
                      </span>
                    </span>
                  </label>
                )
              })}
            </div>

            {search.pagination && search.pagination.last_page > 1 && (
              <div className="mt-3 overflow-hidden rounded-control border border-line">
                <Pagination
                  currentPage={search.pagination.current_page}
                  label="Parent search pagination"
                  lastPage={search.pagination.last_page}
                  perPage={search.pagination.per_page}
                  total={search.pagination.total}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </>
        )}
      </div>

      {fieldError('parent_user_id') && (
        <p className="mt-2 text-xs leading-5 text-danger-600" role="alert">
          {fieldError('parent_user_id')}
        </p>
      )}

      <form
        aria-busy={isSubmitting}
        className="mt-5 space-y-4 border-t border-line pt-5"
        noValidate
        onSubmit={handleSubmit}
      >
        <fieldset className="contents" disabled={isSubmitting}>
          {selectedParent && (
            <div className="rounded-control border border-line bg-canvas/60 px-3.5 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                Selected parent
              </p>
              <p className="mt-1 text-sm font-semibold text-ink">
                {selectedParent.full_name}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {selectedParent.email}
                {selectedOption?.isLinked ? ' · Already linked' : ''}
              </p>
            </div>
          )}

          <FormField
            error={fieldError('relationship_type')}
            htmlFor="link-parent-relationship-type"
            label="Relationship to student"
          >
            <Select
              id="link-parent-relationship-type"
              invalid={Boolean(fieldError('relationship_type'))}
              name="relationship_type"
              required
              value={relationshipType}
              onChange={(event) => {
                if (isRelationshipType(event.currentTarget.value)) {
                  setRelationshipType(event.currentTarget.value)
                  setFormError(null)
                  setFieldErrors({})
                }
              }}
            >
              {RELATIONSHIP_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FormField>

          <label className="flex items-start gap-3 rounded-control border border-line bg-canvas/40 px-3.5 py-3">
            <input
              checked={isPrimary}
              className="mt-0.5 size-4 shrink-0 accent-primary"
              name="is_primary"
              type="checkbox"
              onChange={(event) => {
                setIsPrimary(event.currentTarget.checked)
                setFormError(null)
                setFieldErrors({})
              }}
            />
            <span>
              <span className="block text-sm font-medium text-ink">
                Set as primary guardian
              </span>
              <span className="mt-0.5 block text-xs leading-5 text-muted">
                A student can have at most one primary guardian. Setting this
                clears any other primary link automatically.
              </span>
            </span>
          </label>
          {fieldError('is_primary') && (
            <p className="text-xs leading-5 text-danger-600" role="alert">
              {fieldError('is_primary')}
            </p>
          )}
        </fieldset>

        <div className="flex flex-wrap justify-end gap-3 border-t border-line pt-4">
          <Button
            disabled={isSubmitting}
            type="button"
            variant="secondary"
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button loading={isSubmitting} type="submit">
            {isSubmitting ? 'Linking…' : 'Link parent'}
          </Button>
        </div>
      </form>
    </ParentRelationshipModal>
  )
}
