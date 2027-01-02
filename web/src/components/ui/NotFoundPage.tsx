import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <div className="grid min-h-dvh place-items-center bg-surface px-5 text-ink">
      <div className="text-center">
        <p className="text-sm font-semibold text-accent-strong">404</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight [font-stretch:88%]">Page not found</h1>
        <Link
          to="/admin"
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-control bg-accent-strong px-4 text-sm font-semibold text-white hover:bg-ink"
        >
          Go to admin
        </Link>
      </div>
    </div>
  )
}
