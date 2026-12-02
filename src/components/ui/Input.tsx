import type { InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean
}

export function Input({ invalid = false, className = '', ...props }: InputProps) {
  return (
    <input
      className={`min-h-11 w-full rounded-lg border bg-surface px-3.5 py-2.5 text-sm text-ink shadow-sm transition placeholder:text-muted/75 focus-visible:border-brand-600 focus-visible:ring-2 focus-visible:ring-brand-100 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted ${
        invalid
          ? 'border-danger-600 focus-visible:border-danger-600 focus-visible:ring-danger-50'
          : 'border-line'
      } ${className}`}
      aria-invalid={invalid || undefined}
      {...props}
    />
  )
}
