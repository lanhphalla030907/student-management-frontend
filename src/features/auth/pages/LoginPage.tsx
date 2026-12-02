import { useState, useRef, type FormEvent, type KeyboardEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { Alert } from '../../../components/ui/Feedback'
import { Button } from '../../../components/ui/Button'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { useAuth } from '../useAuth'
import { getApiErrorDetails } from '../auth-errors'
import { AuthForm } from '../components/AuthForm'

interface RedirectState {
  from?: { pathname?: string }
}

const MAX_ATTEMPTS = 5
const LOCKOUT_SECONDS = 30

export function LoginPage() {
  const auth = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [capsLock, setCapsLock] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [lockUntil, setLockUntil] = useState<number | null>(null)

  const passwordRef = useRef<HTMLInputElement>(null)
  const from = (location.state as RedirectState | null)?.from?.pathname ?? '/'

  const isLocked = lockUntil !== null && Date.now() < lockUntil
  const remaining = isLocked ? Math.ceil((lockUntil! - Date.now()) / 1000) : 0

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isLocked) return

    setIsSubmitting(true)
    setErrorMessage(null)
    setFieldErrors({})
    auth.clearNotice()

    try {
      await auth.login({ email, password, remember })
      setAttempts(0)
      navigate(from, { replace: true })
    } catch (error) {
      const details = getApiErrorDetails(error)
      setErrorMessage(details.message)
      setFieldErrors(details.fieldErrors)

      const next = attempts + 1
      setAttempts(next)
      if (next >= MAX_ATTEMPTS) {
        setLockUntil(Date.now() + LOCKOUT_SECONDS * 1000)
        setAttempts(0)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  function handlePasswordKey(e: KeyboardEvent<HTMLInputElement>) {
    setCapsLock(e.getModifierState?.('CapsLock') ?? false)
  }

  return (
    <AuthForm
      title="Welcome back"
      description="Sign in to continue to your school management account."
    >
      {/* ── Notice: session restored partially ─────────────────── */}
      {auth.notice && (
        <Alert className="mb-5" tone="warning">
          {auth.notice}
        </Alert>
      )}

      {/* ── Notice: previous session restore failed ────────────── */}
      {auth.status === 'error' && (
        <Alert className="mb-5" tone="warning">
          <div className="flex items-start justify-between gap-3">
            <p className="min-w-0 text-sm">
              Could not restore the previous session: {auth.error}
            </p>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="shrink-0"
              onClick={() => void auth.refreshCurrentUser()}
            >
              Retry
            </Button>
          </div>
        </Alert>
      )}

      {/* ── Error: login failed ────────────────────────────────── */}
      {errorMessage && (
        <Alert className="mb-5" tone="error" role="alert">
          <div className="flex items-start gap-2.5">
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="mt-0.5 size-4 shrink-0"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm-.75-11.5a.75.75 0 011.5 0v4a.75.75 0 01-1.5 0v-4zm.75 8a1 1 0 100-2 1 1 0 000 2z"
                clipRule="evenodd"
              />
            </svg>
            <p className="min-w-0 text-sm">{errorMessage}</p>
          </div>
        </Alert>
      )}

      {/* ── Lockout banner ─────────────────────────────────────── */}
      {isLocked && (
        <Alert className="mb-5" tone="error">
          <p className="text-sm">
            Too many failed attempts. Please try again in{' '}
            <span className="font-semibold tabular-nums">{remaining}s</span>.
          </p>
        </Alert>
      )}

      <form
        className="space-y-5"
        onSubmit={handleSubmit}
        noValidate
        aria-busy={isSubmitting}
      >
        {/* ── Email ──────────────────────────────────────────────── */}
        <FormField label="Email address" htmlFor="email" error={fieldErrors.email}>
          <Input
            autoComplete="email"
            id="email"
            name="email"
            type="email"
            inputMode="email"
            placeholder="you@school.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'email-error' : undefined}
            required
            autoFocus
          />
        </FormField>

        {/* ── Password ───────────────────────────────────────────── */}
        <div>
          <div className="mb-1.5 flex items-baseline justify-between gap-3">
            <label htmlFor="password" className="text-sm font-medium text-ink">
              Password
            </label>
            <Link
              to="/forgot-password"
              tabIndex={-1}
              className="text-xs font-medium text-brand-700 underline decoration-brand-100 underline-offset-4 hover:text-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              Forgot password?
            </Link>
          </div>

          <div className="relative">
            <Input
              ref={passwordRef}
              autoComplete="current-password"
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handlePasswordKey}
              onKeyUp={handlePasswordKey}
              onBlur={() => setCapsLock(false)}
              invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password
                  ? 'password-error'
                  : capsLock
                  ? 'password-caps'
                  : undefined
              }
              required
              className="pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-md text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>

          {capsLock && !fieldErrors.password && (
            <p
              id="password-caps"
              className="mt-1.5 flex items-center gap-1.5 text-xs text-amber-700"
            >
              <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-amber-500" />
              Caps Lock is on
            </p>
          )}
          {fieldErrors.password && (
            <p id="password-error" className="mt-1.5 text-xs text-red-600">
              {fieldErrors.password}
            </p>
          )}
        </div>

        {/* ── Remember me ────────────────────────────────────────── */}
        <label className="flex cursor-pointer select-none items-center gap-2.5 text-sm text-ink">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="size-4 rounded border-line text-brand-600 accent-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          />
          Keep me signed in on this device
        </label>

        {/* ── Submit ─────────────────────────────────────────────── */}
        <Button
          className="w-full"
          type="submit"
          loading={isSubmitting}
          disabled={isSubmitting || isLocked}
        >
          {isLocked
            ? `Try again in ${remaining}s`
            : isSubmitting
            ? 'Signing in…'
            : 'Sign in'}
        </Button>
      </form>

      {/* ── Divider + SSO ────────────────────────────────────────── */}
      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="text-xs font-medium uppercase tracking-wider text-muted">
          or
        </span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <div className="grid gap-2.5">
        <Button
          type="button"
          variant="ghost"
          className="w-full justify-center gap-2 border border-line"
          onClick={() => {
            /* wire to your SSO provider */
          }}
        >
          <GoogleIcon />
          Continue with Google
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="w-full justify-center gap-2 border border-line"
          onClick={() => {
            /* wire to your Microsoft provider */
          }}
        >
          <MicrosoftIcon />
          Continue with Microsoft
        </Button>
      </div>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <p className="mt-8 text-center text-sm text-muted">
        Need an account?{' '}
        <Link
          className="font-semibold text-brand-700 underline decoration-brand-100 underline-offset-4 hover:text-brand-800"
          to="/register"
        >
          Create one
        </Link>
      </p>
    </AuthForm>
  )
}

/* ───────────────────────── Icons (inline, no extra deps) ───────────────────────── */

function EyeIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
    </svg>
  )
}

function GoogleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4.5">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.25 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0012 23z" />
      <path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 015.5 12c0-.73.13-1.44.34-2.1V7.06H2.18a11 11 0 000 9.88l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1a11 11 0 00-9.82 6.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  )
}

function MicrosoftIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4.5">
      <path fill="#F25022" d="M2 2h9.5v9.5H2z" />
      <path fill="#7FBA00" d="M12.5 2H22v9.5h-9.5z" />
      <path fill="#00A4EF" d="M2 12.5h9.5V22H2z" />
      <path fill="#FFB900" d="M12.5 12.5H22V22h-9.5z" />
    </svg>
  )
}