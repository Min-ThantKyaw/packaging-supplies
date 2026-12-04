type PerforatedDividerProps = {
  orientation?: 'horizontal' | 'vertical'
  className?: string
}

/**
 * The tear line. Used only where two things are genuinely separated rather than
 * merely stacked — the sign-in slip splitting into its two entry paths.
 */
export function PerforatedDivider({
  orientation = 'horizontal',
  className = '',
}: PerforatedDividerProps) {
  const rule =
    orientation === 'horizontal'
      ? 'w-full border-t-2 border-dashed border-silver'
      : 'h-full border-l-2 border-dashed border-silver'

  return <div role="presentation" aria-hidden="true" className={`${rule} ${className}`} />
}
