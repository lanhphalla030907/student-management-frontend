import type { HTMLAttributes, ReactNode } from 'react'

interface CardProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode
}

export function Card({ className = '', children }: CardProps) {
  return (
    <section className={`rounded-xl border border-line/50 bg-surface ${className}`}>
      {children}
    </section>
  )
}
