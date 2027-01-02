import type { ReactNode } from 'react'
import { PageHeader } from '../../../components/ui/PageHeader'

type AdminPlaceholderPageProps = {
  title: string
  subtitle: string
  action?: ReactNode
}

export default function AdminPlaceholderPage({
  title,
  subtitle,
  action,
}: AdminPlaceholderPageProps) {
  return (
    <div>
      <PageHeader title={title} subtitle={subtitle} action={action} />
      <section className="rounded-card border border-line bg-card p-4 sm:p-5">
        <p className="max-w-prose text-sm leading-6 text-muted">
          This screen will be built in its own feature spec.
        </p>
      </section>
    </div>
  )
}
