import { Link } from 'react-router'
import { useSession } from '../../auth/session'
import { AccountPanel } from '../components/AccountPanel'

export default function AccountHomePage() {
  const { user } = useSession()
  const firstName = user?.name.trim().split(/\s+/)[0] || 'there'

  return (
    <div className="space-y-5">
      <AccountPanel
        eyebrow="Account"
        title={`Welcome back, ${firstName}`}
        description="Your delivery details and order history will build up here as the shop comes online."
      >
        <dl className="grid gap-5 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Name</dt>
            <dd className="mt-1 text-sm text-ink">{user?.name ?? '—'}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Email</dt>
            <dd className="mt-1 break-all text-sm text-ink">{user?.email ?? '—'}</dd>
          </div>
        </dl>
      </AccountPanel>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          to="/account/orders"
          className="rounded-card border border-line bg-card p-5 transition-colors hover:border-accent/50"
        >
          <p className="text-sm font-semibold text-ink">Orders</p>
          <p className="mt-1 text-sm leading-6 text-muted">
            Track past orders and repeat a pack in a few taps once checkout is live.
          </p>
          <span className="mt-3 inline-block text-sm font-semibold text-accent-strong">
            View orders →
          </span>
        </Link>

        <Link
          to="/account/addresses"
          className="rounded-card border border-line bg-card p-5 transition-colors hover:border-accent/50"
        >
          <p className="text-sm font-semibold text-ink">Addresses</p>
          <p className="mt-1 text-sm leading-6 text-muted">
            Saved delivery details will appear here, ready for the next order.
          </p>
          <span className="mt-3 inline-block text-sm font-semibold text-accent-strong">
            View addresses →
          </span>
        </Link>
      </div>
    </div>
  )
}
