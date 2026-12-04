import type { ReactNode } from 'react'

type AccountPanelProps = {
  eyebrow?: string
  title: string
  description?: string
  children?: ReactNode
}

export function AccountPanel({ eyebrow, title, description, children }: AccountPanelProps) {
  return (
    <section className="rounded-card border border-line bg-card p-6 sm:p-8">
      {eyebrow ? (
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-strong">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink [font-stretch:88%] sm:text-3xl">
        {title}
      </h1>
      {description ? <p className="mt-2 text-sm leading-6 text-muted">{description}</p> : null}
      {children ? <div className="mt-6">{children}</div> : null}
    </section>
  )
}
