import { Navigate, Outlet, useLocation, type Location } from 'react-router'
import { ForbiddenPage } from '../components/ui/ForbiddenPage'
import { PageFallback } from '../components/ui/PageFallback'
import { SessionError } from '../features/auth/components/SessionError'
import { useSession } from '../features/auth/session'

/**
 * Requires a session. The server still enforces the token; this only keeps
 * signed-out visitors out of the account screens and redirects when a token
 * expires mid-visit, preserving `?redirect=`.
 */
export function RequireAuth() {
  const location = useLocation()
  const { status, refetch } = useSession()

  if (status === 'anonymous') {
    return <Navigate to={loginRedirect(location)} replace />
  }

  if (status === 'error') {
    return <SessionError onRetry={refetch} />
  }

  if (status === 'loading') {
    return <PageFallback />
  }

  return <Outlet />
}

/**
 * Requires an admin-role session. The role check is UX only; every
 * `/api/admin/*` route enforces it server-side.
 */
export function AdminRoute() {
  const location = useLocation()
  const { status, user, refetch } = useSession()

  if (status === 'anonymous') {
    return <Navigate to={loginRedirect(location)} replace />
  }

  if (status === 'error') {
    return <SessionError onRetry={refetch} />
  }

  if (status === 'loading') {
    return <PageFallback />
  }

  if (user?.role !== 'admin') {
    return <ForbiddenPage />
  }

  return <Outlet />
}

function loginRedirect(location: Location): string {
  const target = `${location.pathname}${location.search}${location.hash}`

  return `/login?redirect=${encodeURIComponent(target)}`
}
