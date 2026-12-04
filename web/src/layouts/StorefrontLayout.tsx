import { Menu } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router'
import { CategoryDrawer } from '../features/catalog/components/CategoryDrawer'
import { CategoryMenu } from '../features/catalog/components/CategoryMenu'
import { useSession, useSignOut } from '../features/auth/session'

function navClass(isActive: boolean): string {
  const base = 'rounded-control px-3 py-2 text-sm font-semibold transition-colors'

  return isActive
    ? `${base} bg-accent-soft text-accent-strong`
    : `${base} text-ink/70 hover:bg-surface hover:text-ink`
}

export default function StorefrontLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const closeDrawer = useCallback(() => setDrawerOpen(false), [])
  const { status } = useSession()
  const signOut = useSignOut()

  // Drawer links close it themselves; this covers the hardware/browser back
  // button, which can change the route while the overlay is open.
  useEffect(() => {
    function onPopState() {
      setDrawerOpen(false)
    }

    window.addEventListener('popstate', onPopState)

    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <NavLink to="/" end className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-control bg-accent text-sm font-bold text-white">
              MG
            </span>
            <span className="text-base font-bold tracking-tight [font-stretch:92%]">
              MG Packaging
            </span>
          </NavLink>

          <CategoryMenu />

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-expanded={drawerOpen}
            aria-controls="storefront-category-drawer"
            className="inline-flex items-center gap-2 rounded-control border border-line bg-card px-3 py-2 text-sm font-semibold text-ink/80 hover:border-muted/40 lg:hidden"
          >
            <Menu className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span className="hidden sm:inline">Categories</span>
          </button>

          <NavLink
            to="/account"
            className="ml-auto inline-flex items-center rounded-control px-2 py-2 text-sm font-semibold text-ink/70 hover:text-ink lg:hidden"
          >
            Account
          </NavLink>

          <nav aria-label="Main" className="ml-auto hidden items-center gap-1 lg:flex">
            <NavLink to="/account" className={({ isActive }) => navClass(isActive)}>
              Account
            </NavLink>
            {status === 'authenticated' ? (
              <button
                type="button"
                onClick={() => signOut.mutate()}
                disabled={signOut.isPending}
                className={`${navClass(false)} disabled:opacity-60`}
              >
                {signOut.isPending ? 'Signing out…' : 'Sign out'}
              </button>
            ) : status === 'loading' ? null : (
              <NavLink to="/login" className={({ isActive }) => navClass(isActive)}>
                Sign in
              </NavLink>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <Outlet />
      </main>

      <footer className="border-t border-line bg-card">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>Bags and mailers, sold by the pack.</p>
          <p className="tabular-nums">Yangon · Mon–Sat, 9am–6pm · Prices in kyat</p>
        </div>
      </footer>

      <div id="storefront-category-drawer">
        <CategoryDrawer open={drawerOpen} onClose={closeDrawer} />
      </div>
    </div>
  )
}
