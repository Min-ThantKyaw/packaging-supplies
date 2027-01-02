import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'
import { PageHeader } from '../../../components/ui/PageHeader'

type AdminNestedPlaceholderPageProps = {
  title: string
  subtitle: string
  backTo: string
  backLabel: string
  saveLabel: string
}

export default function AdminNestedPlaceholderPage({
  title,
  subtitle,
  backTo,
  backLabel,
  saveLabel,
}: AdminNestedPlaceholderPageProps) {
  return (
    <div>
      <Link
        to={backTo}
        className="mb-2.5 hidden items-center gap-1 text-[13px] font-semibold text-muted transition-colors hover:text-ink lg:inline-flex"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        {backLabel}
      </Link>

      <PageHeader title={title} subtitle={subtitle} />

      <section className="rounded-card border border-line bg-card p-4 sm:p-5">
        <p className="max-w-prose text-sm leading-6 text-muted">
          Nested route placeholder. The bottom tab bar is hidden here; the screen can use the
          sticky action bar below.
        </p>
      </section>

      <div className="sticky bottom-[calc(12px+env(safe-area-inset-bottom))] z-10 mt-4 flex items-center justify-between gap-3 rounded-card border border-line bg-card p-2.5 shadow-[0_4px_16px_rgba(15,23,42,0.08)] lg:bottom-0">
        <Link
          to={backTo}
          className="inline-flex min-h-11 items-center justify-center rounded-control border border-line bg-card px-4 text-sm font-semibold text-ink transition-colors hover:bg-surface"
        >
          Cancel
        </Link>
        <button
          type="button"
          className="inline-flex min-h-11 items-center justify-center rounded-control bg-accent-strong px-4 text-sm font-semibold text-white transition-colors hover:bg-ink"
        >
          {saveLabel}
        </button>
      </div>
    </div>
  )
}
