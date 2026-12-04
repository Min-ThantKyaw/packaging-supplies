import { Link } from 'react-router'
import { buttonPrimary } from './button'

/**
 * Client-side UX for a signed-in customer visiting /admin. The server still
 * enforces the admin role on every admin endpoint.
 */
export function ForbiddenPage() {
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-16 sm:px-6">
      <section className="rounded-card border border-line bg-card p-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-danger">403</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-ink [font-stretch:88%]">
          Not available
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          This area is for the shop owner. Your account does not have admin access.
        </p>
        <Link to="/" className={`${buttonPrimary} mt-6`}>
          Back to the shop
        </Link>
      </section>
    </div>
  )
}
