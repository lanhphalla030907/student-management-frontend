import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { PARENT_PASSWORD_MIN_LENGTH } from '../parent-management-utils'
import type { ParentFormValues } from '../types'

interface ParentAccountFieldsProps {
  values: ParentFormValues
  isEditing: boolean
  isSubmitting: boolean
  fieldError: (field: string) => string | undefined
  onChange: (field: keyof ParentFormValues, value: string) => void
}

export function ParentAccountFields({
  values,
  isEditing,
  isSubmitting,
  fieldError,
  onChange,
}: ParentAccountFieldsProps) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          error={fieldError('full_name')}
          htmlFor="parent-form-full-name"
          label="Full name"
        >
          <Input
            autoComplete="name"
            disabled={isSubmitting}
            id="parent-form-full-name"
            invalid={Boolean(fieldError('full_name'))}
            name="full_name"
            required
            value={values.full_name}
            onChange={(event) =>
              onChange('full_name', event.currentTarget.value)
            }
          />
        </FormField>

        <FormField
          error={fieldError('email')}
          htmlFor="parent-form-email"
          label="Email"
        >
          <Input
            autoComplete="email"
            disabled={isSubmitting}
            id="parent-form-email"
            invalid={Boolean(fieldError('email'))}
            name="email"
            required
            type="email"
            value={values.email}
            onChange={(event) => onChange('email', event.currentTarget.value)}
          />
        </FormField>

        <FormField
          error={fieldError('phone')}
          htmlFor="parent-form-phone"
          label="Phone"
        >
          <Input
            autoComplete="tel"
            disabled={isSubmitting}
            id="parent-form-phone"
            invalid={Boolean(fieldError('phone'))}
            name="phone"
            required
            type="tel"
            value={values.phone}
            onChange={(event) => onChange('phone', event.currentTarget.value)}
          />
        </FormField>

        <FormField
          error={fieldError('occupation')}
          helperText="Optional"
          htmlFor="parent-form-occupation"
          label="Occupation"
        >
          <Input
            disabled={isSubmitting}
            id="parent-form-occupation"
            invalid={Boolean(fieldError('occupation'))}
            name="occupation"
            value={values.occupation}
            onChange={(event) =>
              onChange('occupation', event.currentTarget.value)
            }
          />
        </FormField>

        <div className="sm:col-span-2">
          <FormField
            error={fieldError('address')}
            helperText="Optional"
            htmlFor="parent-form-address"
            label="Address"
          >
            <textarea
              aria-invalid={Boolean(fieldError('address')) || undefined}
              className={`min-h-24 w-full rounded-control border bg-surface px-3.5 py-2.5 text-sm text-ink shadow-sm transition placeholder:text-muted/75 focus-visible:border-brand-600 focus-visible:ring-2 focus-visible:ring-brand-100 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted ${
                fieldError('address')
                  ? 'border-danger-600 focus-visible:border-danger-600 focus-visible:ring-danger-50'
                  : 'border-line'
              }`}
              disabled={isSubmitting}
              id="parent-form-address"
              name="address"
              value={values.address}
              onChange={(event) =>
                onChange('address', event.currentTarget.value)
              }
            />
          </FormField>
        </div>

        <FormField
          error={fieldError('password')}
          helperText={
            isEditing
              ? 'Optional. Leave both password fields blank to keep the current password.'
              : `Minimum ${PARENT_PASSWORD_MIN_LENGTH} characters.`
          }
          htmlFor="parent-form-password"
          label={isEditing ? 'New password' : 'Password'}
        >
          <Input
            autoComplete="new-password"
            disabled={isSubmitting}
            id="parent-form-password"
            invalid={Boolean(fieldError('password'))}
            minLength={PARENT_PASSWORD_MIN_LENGTH}
            name="password"
            required={!isEditing}
            type="password"
            value={values.password}
            onChange={(event) =>
              onChange('password', event.currentTarget.value)
            }
          />
        </FormField>

        <FormField
          error={fieldError('password_confirmation')}
          helperText={
            isEditing
              ? 'Only required when setting a new password.'
              : 'Repeat the password exactly.'
          }
          htmlFor="parent-form-password-confirmation"
          label="Confirm password"
        >
          <Input
            autoComplete="new-password"
            disabled={isSubmitting}
            id="parent-form-password-confirmation"
            invalid={Boolean(fieldError('password_confirmation'))}
            minLength={PARENT_PASSWORD_MIN_LENGTH}
            name="password_confirmation"
            required={!isEditing}
            type="password"
            value={values.password_confirmation}
            onChange={(event) =>
              onChange('password_confirmation', event.currentTarget.value)
            }
          />
        </FormField>
      </div>

      <p className="mt-4 text-xs leading-5 text-muted">
        Role and internal account identifiers are assigned by the backend and
        cannot be changed here.
      </p>
    </>
  )
}
