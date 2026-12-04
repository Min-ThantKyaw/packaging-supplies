const base =
  'inline-flex items-center justify-center gap-2 font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50'

export const buttonPrimary = `${base} rounded-control bg-accent-strong px-4 py-2.5 text-sm text-white hover:bg-ink`

export const buttonQuiet = `${base} rounded-control border border-line bg-card px-4 py-2.5 text-sm text-ink hover:bg-surface`

export const buttonTight = `${base} rounded-control border border-line bg-card px-2.5 py-1 text-[13px] text-ink hover:bg-surface`

export const buttonDanger = `${base} rounded-control bg-danger px-4 py-2.5 text-sm text-white hover:bg-danger/90`
