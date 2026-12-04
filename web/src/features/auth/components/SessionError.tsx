import { buttonQuiet } from '../../../components/ui/button'

type SessionErrorProps = {
  onRetry: () => void
}

/**
 * Shown when a stored token cannot be validated because the API is
 * unreachable. The token is kept so a retry can succeed without signing in
 * again.
 */
export function SessionError({ onRetry }: SessionErrorProps) {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-16 sm:px-6">
      <section className="rounded-card border border-line bg-card p-6 text-center">
        <h1 className="text-xl font-semibold tracking-tight text-ink [font-stretch:88%]">
          Could not reach the shop
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Your account details did not load. Check your connection and try again.
        </p>
        <button type="button" onClick={onRetry} className={`${buttonQuiet} mt-5`}>
          Try again
        </button>
      </section>
    </div>
  )
}
