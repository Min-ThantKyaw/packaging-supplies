import { Link, NavLink, Outlet } from 'react-router'
import type { NavLinkRenderProps } from 'react-router'
import { buttonQuiet } from '../components/ui/button'
import { useSession, useSignOut } from '../features/auth/session'

function accountNavClass({ isActive }: NavLinkRenderProps): string {
  const base = 'rounded-control px-3 py-2 text-sm font-semibold transition-colors'

  return isActive
    ? `${base} bg-accent-soft text-accent-strong`
    : `${base} text-ink/70 hover:bg-surface hover:text-ink`
}

export default function AccountLayout() {
  const { user } = useSession()
  const signOut = useSignOut()

  return (
    <div className="min-h-screen bg-surface text-ink">
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-control bg-accent text-sm font-bold text-white">
              MG
            </span>
            <span className="text-base font-bold tracking-tight [font-stretch:92%]">
              MG Packaging
            </span>
          </Link>
          <Link
            to="/"
            className="ml-auto text-sm font-medium text-muted transition-colors hover:text-ink"
          >
            ← Back to the shop
          </Link>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8 sm:px-6 md:grid-cols-[220px_1fr] md:gap-8 md:py-10">
        <aside className="md:sticky md:top-6 md:self-start">
          <div className="rounded-card border border-line bg-card p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Signed in as
            </p>
            <p className="mt-1 truncate text-sm font-semibold text-ink">{user?.name ?? '…'}</p>
            <p className="truncate text-[13px] text-muted">{user?.email ?? 'Loading…'}</p>
            <button
              type="button"
              onClick={() => signOut.mutate()}
              disabled={signOut.isPending}
              className={`${buttonQuiet} mt-4 w-full`}
            >
              {signOut.isPending ? 'Signing out…' : 'Sign out'}
            </button>
          </div>

          <nav aria-label="Account" className="mt-4 flex flex-wrap gap-1 md:flex-col">
            <NavLink to="/account" end className={accountNavClass}>
              Overview
            </NavLink>
            <NavLink to="/account/orders" className={accountNavClass}>
              Orders
            </NavLink>
            <NavLink to="/account/addresses" className={accountNavClass}>
              Addresses
            </NavLink>
          </nav>
        </aside>

        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
