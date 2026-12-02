import type { PropsWithChildren } from 'react'
import { Card } from '../../../components/ui/Card'

interface AuthFormProps extends PropsWithChildren {
  title: string
  description: string
}

export function AuthForm({ title, description, children }: AuthFormProps) {
  return (
    <main className="grid min-h-screen place-items-center bg-canvas px-4 py-10">
      <div className="w-full max-w-[28rem]">
        <div className="mb-6 flex items-center justify-center gap-3">
          <div
            aria-hidden="true"
            className="grid size-11 place-items-center rounded-xl bg-brand-700 text-lg font-bold text-white shadow-sm"
          >
            S
          </div>
          <div>
            <p className="font-bold tracking-tight text-ink">
              School Management
            </p>
            <p className="text-xs text-muted">A clearer view of school life</p>
          </div>
        </div>
        <Card className="p-6 sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight text-ink">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
          <div className="mt-6">{children}</div>
        </Card>
        <p className="mt-5 text-center text-xs text-muted">
          Secure access for your school community
        </p>
      </div>
    </main>
  )
}
