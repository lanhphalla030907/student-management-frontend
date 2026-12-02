import type { ReactNode } from 'react'

interface FormFieldProps {
  label: string
  htmlFor: string
  helperText?: string
  error?: string
  children: ReactNode
}

export function FormField({
  label,
  htmlFor,
  helperText,
  error,
  children,
}: FormFieldProps) {
  const helperId = helperText ? `${htmlFor}-helper` : undefined
  const errorId = error ? `${htmlFor}-error` : undefined

  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-semibold text-ink" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {helperText && !error && (
        <p className="text-xs leading-5 text-muted" id={helperId}>
          {helperText}
        </p>
      )}
      {error && (
        <p className="text-xs leading-5 text-danger-600" id={errorId}>
          {error}
        </p>
      )}
    </div>
  )
}
