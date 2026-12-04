import {
  ChevronLeft,
  ChevronRight,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  Store,
  Tags,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import { buttonQuiet } from '../components/ui/button'
import { adminNavLinkClass } from '../components/ui/nav'
import { useSession, useSignOut } from '../features/auth/session'
import type { AuthUser } from '../api/auth'
import { useDialogA11y } from '../hooks/useDialogA11y'

const SIDEBAR_KEY = 'admin_sidebar'

const navItems = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/categories', label: 'Categories', icon: Tags, end: false },
]

/** Not built yet: shown as text so the roadmap is visible without dead links. */
const upcoming = [
  { label: 'Products', icon: Package },
  { label: 'Orders', icon: ShoppingBag },
  { label: 'Reports', icon: FileText },
]

export default function AdminLayout() {
  const { user } = useSession()
  const signOut = useSignOut()
  const [collapsed, setCollapsed] = useState(
    () => window.localStorage.getItem(SIDEBAR_KEY) === 'collapsed',
  )
  const [drawerOpen, setDrawerOpen] = useState(false)

  function toggleSidebar() {
    const next = !collapsed
    setCollapsed(next)
    window.localStorage.setItem(SIDEBAR_KEY, next ? 'collapsed' : 'open')
  }

  return (
    <div className="flex min-h-screen bg-surface text-ink">
      <aside
        id="admin-sidebar"
        className={`sticky top-0 hidden h-screen shrink-0 flex-col overflow-y-auto border-r border-line bg-card transition-[width] duration-200 lg:flex ${
          collapsed ? 'w-16' : 'w-60'
        }`}
      >
        <SidebarContent
          user={user}
          collapsed={collapsed}
          signingOut={signOut.isPending}
          onSignOut={() => signOut.mutate()}
          onToggle={toggleSidebar}
        />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-card/95 px-4 py-3 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open admin menu"
            aria-expanded={drawerOpen}
            aria-controls="admin-drawer"
            className="inline-flex h-9 w-9 items-center justify-center rounded-control border border-line bg-card text-ink"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>

          <span className="text-sm font-bold tracking-tight">Admin</span>

          <button
            type="button"
            onClick={() => signOut.mutate()}
            disabled={signOut.isPending}
            className="ml-auto text-[13px] font-medium text-muted hover:text-ink"
          >
            {signOut.isPending ? 'Signing out…' : 'Sign out'}
          </button>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-5xl">
            <Outlet />
          </div>
        </main>
      </div>

      <AdminDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  )
}

type SidebarContentProps = {
  user: AuthUser | null
  collapsed?: boolean
  signingOut?: boolean
  onSignOut?: () => void
  onToggle?: () => void
  onNavigate?: () => void
}

function SidebarContent({
  user,
  collapsed = false,
  signingOut = false,
  onSignOut,
  onToggle,
  onNavigate,
}: SidebarContentProps) {
  return (
    <>
      <div
        className={`flex py-4 ${
          collapsed ? 'flex-col items-center gap-1 px-2' : 'items-center gap-2 px-4'
        }`}
      >
        <Link to="/admin" onClick={onNavigate} className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-control bg-accent text-sm font-bold text-white [font-stretch:88%]">
            MG
          </span>
          {collapsed ? null : (
            <span className="leading-tight">
              <span className="block text-sm font-bold tracking-tight">Admin</span>
              <span className="block text-[11px] text-muted">MG Packaging</span>
            </span>
          )}
        </Link>

        {onToggle ? (
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={!collapsed}
            aria-controls="admin-sidebar"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-control text-muted transition-colors hover:bg-surface hover:text-ink ${
              collapsed ? 'mt-2' : 'ml-auto'
            }`}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        ) : null}
      </div>

      <nav
        aria-label="Admin"
        className={`flex flex-col gap-1 px-2 ${collapsed ? 'items-center' : ''}`}
      >
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              `${adminNavLinkClass({ isActive })} flex items-center gap-2 ${
                collapsed ? 'justify-center' : ''
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {collapsed ? <span className="sr-only">{label}</span> : label}
          </NavLink>
        ))}

        {upcoming.map(({ label, icon: Icon }) => (
          <span
            key={label}
            title={collapsed ? `${label} (soon)` : undefined}
            className={`flex items-center gap-2 rounded-control px-3 py-2 text-sm font-semibold text-muted/70 ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {collapsed ? (
              <span className="sr-only">{label} (soon)</span>
            ) : (
              <>
                {label}
                <span className="rounded-full border border-line px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-muted">
                  Soon
                </span>
              </>
            )}
          </span>
        ))}
      </nav>

      <div
        className={`mt-auto border-t border-line p-3 ${
          collapsed ? 'flex flex-col items-center gap-2' : ''
        }`}
      >
        {collapsed ? (
          <>
            <button
              type="button"
              onClick={onSignOut}
              disabled={signingOut}
              title="Sign out"
              className="inline-flex h-9 w-9 items-center justify-center rounded-control text-muted transition-colors hover:bg-surface hover:text-ink disabled:opacity-60"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">Sign out</span>
            </button>
            <Link
              to="/"
              title="View storefront"
              className="inline-flex h-9 w-9 items-center justify-center rounded-control text-muted transition-colors hover:bg-surface hover:text-ink"
            >
              <Store className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">View storefront</span>
            </Link>
          </>
        ) : (
          <>
            <p className="truncate text-sm font-semibold text-ink">{user?.name ?? '…'}</p>
            <p className="truncate text-[12px] text-muted">{user?.email ?? 'Loading…'}</p>
            <button
              type="button"
              onClick={onSignOut}
              disabled={signingOut}
              className={`${buttonQuiet} mt-3 w-full`}
            >
              {signingOut ? 'Signing out…' : 'Sign out'}
            </button>
            <Link
              to="/"
              className="mt-3 block text-[13px] font-medium text-muted transition-colors hover:text-ink"
            >
              View storefront
            </Link>
          </>
        )}
      </div>
    </>
  )
}

function AdminDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) {
    return null
  }

  return <DrawerBody onClose={onClose} />
}

function DrawerBody({ onClose }: { onClose: () => void }) {
  const dialogRef = useDialogA11y(onClose)
  const { user } = useSession()
  const signOut = useSignOut()

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <button
        type="button"
        aria-label="Close admin menu"
        onClick={onClose}
        className="absolute inset-0 bg-ink/50 backdrop-blur-sm"
      />

      <div
        id="admin-drawer"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Admin menu"
        tabIndex={-1}
        className="absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col border-r border-line bg-card shadow-2xl"
      >
        <div className="flex items-center justify-end px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-control text-muted hover:bg-surface hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <SidebarContent
          user={user}
          signingOut={signOut.isPending}
          onSignOut={() => signOut.mutate()}
          onNavigate={onClose}
        />
      </div>
    </div>
  )
}
