import { buttonQuiet } from '../../../components/ui/button'

type QueryErrorPanelProps = {
  message: string
  onRetry: () => void
}

/** Shared failure state for admin screens; keeps the retry action consistent. */
export function QueryErrorPanel({ message, onRetry }: QueryErrorPanelProps) {
  return (
    <div
      role="alert"
      className="rounded-card border border-danger/30 bg-card px-5 py-6 text-sm"
    >
      <p className="font-semibold text-ink">That did not load</p>
      <p className="mt-1 text-ink/70">{message}</p>
      <button type="button" onClick={onRetry} className={`${buttonQuiet} mt-4`}>
        Try again
      </button>
    </div>
  )
}
