import type { NavLinkRenderProps } from 'react-router'

const base = 'rounded-full px-3 py-1.5 text-sm font-medium transition'

export function navLinkClass({ isActive }: NavLinkRenderProps): string {
  return isActive
    ? `${base} bg-slate-900 text-white`
    : `${base} text-slate-600 hover:bg-slate-100 hover:text-slate-900`
}

/** Storefront chrome uses the D01 tokens; admin and account keep `navLinkClass` until D04. */
const storefrontBase = 'rounded-label px-3 py-1.5 text-sm font-medium transition-colors'

export function storefrontNavLinkClass({ isActive }: NavLinkRenderProps): string {
  return isActive
    ? `${storefrontBase} bg-ink text-sheet`
    : `${storefrontBase} text-ink/70 hover:bg-sheet hover:text-ink`
}

const adminBase = 'rounded-control px-3 py-2 text-sm font-semibold transition-colors'

/** Takes `{ isActive }` so callers can compose extra layout classes per item. */
export function adminNavLinkClass({ isActive }: { isActive: boolean }): string {
  return isActive
    ? `${adminBase} bg-accent-soft text-accent-strong`
    : `${adminBase} text-ink/70 hover:bg-surface hover:text-ink`
}
