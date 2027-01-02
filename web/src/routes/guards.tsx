import { Navigate, Outlet, useLocation } from 'react-router'
import { PageFallback } from '../components/ui/PageFallback'
import { useSession } from '../features/auth/session'

export function RequireAuth() {
  const session = useSession()
  const location = useLocation()

  if (session.status === 'loading') {
    return <PageFallback />
  }

  if (session.status === 'error') {
    return (
      <div className="grid min-h-dvh place-items-center bg-surface px-5 text-ink">
        <div className="w-full max-w-sm rounded-card border border-line bg-card p-5 text-center">
          <h1 className="text-lg font-bold [font-stretch:88%]">Could not reach the shop</h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            Your session did not load. Check your connection and try again.
          </p>
          <button
            type="button"
            onClick={() => session.refetch()}
            className="mt-4 inline-flex min-h-11 items-center justify-center rounded-control border border-line bg-card px-4 text-sm font-semibold text-ink hover:bg-surface"
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  if (session.status !== 'authenticated') {
    const redirect = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/login?redirect=${redirect}`} replace />
  }

  return <Outlet />
}
