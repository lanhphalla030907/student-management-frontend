import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { Alert } from '../../../components/ui/Feedback'
import { Button } from '../../../components/ui/Button'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { useAuth } from '../useAuth'
import { getApiErrorDetails } from '../auth-errors'
import { AuthForm } from '../components/AuthForm'

export function RegisterPage() {
  const auth = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)
    setErrorMessage(null)
    setFieldErrors({})
    auth.clearNotice()

    try {
      await auth.register({
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
      })
      navigate('/', { replace: true })
    } catch (error) {
      const details = getApiErrorDetails(error)
      setErrorMessage(details.message)
      setFieldErrors(details.fieldErrors)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthForm
      title="Create account"
      description="Register a school management account."
    >
      {auth.status === 'error' && (
        <Alert className="mb-4" tone="warning">
          <p>Could not restore the previous session: {auth.error}</p>
          <Button
            type="button"
            className="mt-2"
            size="sm"
            variant="ghost"
            onClick={() => void auth.refreshCurrentUser()}
          >
            Retry
          </Button>
        </Alert>
      )}
      {errorMessage && (
        <Alert className="mb-4" tone="error">
          {errorMessage}
        </Alert>
      )}
      <form
        className="space-y-4"
        onSubmit={handleSubmit}
        noValidate
        aria-busy={isSubmitting}
      >
        <FormField label="Full name" htmlFor="name" error={fieldErrors.name}>
          <Input
            autoComplete="name"
            id="name"
            name="name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? 'name-error' : undefined}
            required
          />
        </FormField>
        <FormField label="Email address" htmlFor="email" error={fieldErrors.email}>
          <Input
            autoComplete="email"
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'email-error' : undefined}
            required
          />
        </FormField>
        <FormField
          label="Password"
          htmlFor="password"
          helperText="Use at least 8 characters."
          error={fieldErrors.password}
        >
          <Input
            autoComplete="new-password"
            id="password"
            name="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password ? 'password-error' : 'password-helper'
            }
            required
          />
        </FormField>
        <FormField
          label="Confirm password"
          htmlFor="password_confirmation"
          error={fieldErrors.password_confirmation}
        >
          <Input
            autoComplete="new-password"
            id="password_confirmation"
            name="password_confirmation"
            type="password"
            value={passwordConfirmation}
            onChange={(event) => setPasswordConfirmation(event.target.value)}
            invalid={Boolean(fieldErrors.password_confirmation)}
            aria-describedby={
              fieldErrors.password_confirmation
                ? 'password-confirmation-error'
                : undefined
            }
            required
          />
        </FormField>
        <Button
          className="w-full"
          type="submit"
          loading={isSubmitting}
        >
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Already registered?{' '}
        <Link className="font-semibold text-brand-700 underline decoration-brand-100 underline-offset-4 hover:text-brand-800" to="/login">
          Sign in
        </Link>
      </p>
    </AuthForm>
  )
}
