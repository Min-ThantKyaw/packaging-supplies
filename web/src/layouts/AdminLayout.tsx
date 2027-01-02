import { ArrowLeft, LogOut } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import {
  adminIsNested,
  adminNavItems,
  adminPageTitle,
  adminSectionForPath,
} from '../features/admin/nav'
import { useSession, useSignOut } from '../features/auth/session'

export default function AdminLayout() {
  const { user } = useSession()
  const signOut = useSignOut()
  const { pathname } = useLocation()

  const section = adminSectionForPath(pathname)
  const nested = adminIsNested(pathname)
  const title = adminPageTitle(pathname)
  const backTo = section?.to ?? '/admin'
  const backLabel = section?.label ?? 'Admin'

  return (
    <div className="min-h-dvh bg-surface text-ink lg:flex">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col overflow-y-auto border-r border-line bg-card p-3 lg:flex">
        <Link to="/admin" className="flex items-center gap-2 px-2 pt-1 pb-4">
          <span className="grid h-9 w-9 place-items-center rounded-control bg-accent text-sm font-bold text-white [font-stretch:88%]">
            MG
          </span>
          <span className="text-base font-bold tracking-tight [font-stretch:92%]">
            MG Packaging
          </span>
        </Link>

        <nav aria-label="Admin" className="flex flex-col gap-0.5">
          {adminNavItems.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex min-h-11 items-center gap-2.5 rounded-control px-3 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-accent-soft text-accent-strong'
                      : 'text-muted hover:bg-surface hover:text-ink'
                  }`
                }
              >
                <Icon className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="mt-auto border-t border-line pt-3">
          <p className="truncate px-2 text-sm font-semibold text-ink">{user?.name ?? 'Owner'}</p>
          <p className="truncate px-2 text-xs text-muted">{user?.email ?? ''}</p>
          <button
            type="button"
            onClick={() => signOut.mutate()}
            disabled={signOut.isPending}
            className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-control border border-line bg-card px-4 text-sm font-semibold text-ink transition-colors hover:bg-surface disabled:pointer-events-none disabled:opacity-50"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            {signOut.isPending ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      </aside>

      <div
        className={`flex min-w-0 flex-1 flex-col ${
          nested ? '' : 'pb-[calc(64px+env(safe-area-inset-bottom))] lg:pb-0'
        }`}
      >
        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-line bg-card/95 px-2 pl-3 backdrop-blur lg:hidden">
          <div className="flex min-w-0 items-center gap-2">
            {nested ? (
              <Link
                to={backTo}
                aria-label={`Back to ${backLabel}`}
                className="inline-grid h-11 w-11 shrink-0 place-items-center rounded-control text-muted transition-colors hover:bg-surface hover:text-ink"
              >
                <ArrowLeft className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </Link>
            ) : (
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-control bg-accent text-xs font-bold text-white [font-stretch:88%]">
                MG
              </span>
            )}
            <span className="truncate text-[15px] font-bold tracking-tight [font-stretch:92%]">
              {title}
            </span>
          </div>

          <button
            type="button"
            onClick={() => signOut.mutate()}
            disabled={signOut.isPending}
            aria-label="Sign out"
            title="Sign out"
            className="inline-grid h-11 w-11 shrink-0 place-items-center rounded-control text-muted transition-colors hover:bg-surface hover:text-ink disabled:pointer-events-none disabled:opacity-50"
          >
            <LogOut className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-4 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>

        {/* Mobile bottom tab bar — hidden on nested screens */}
        {nested ? null : (
          <nav
            aria-label="Admin mobile"
            className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-card/95 px-1 pt-1 pb-[calc(4px+env(safe-area-inset-bottom))] backdrop-blur lg:hidden"
          >
            {adminNavItems.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-control px-0.5 py-1.5 text-[11px] font-semibold transition-colors ${
                      isActive
                        ? 'bg-accent-soft text-accent-strong'
                        : 'text-muted hover:text-ink'
                    }`
                  }
                >
                  <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </nav>
        )}
      </div>
    </div>
  )
}
