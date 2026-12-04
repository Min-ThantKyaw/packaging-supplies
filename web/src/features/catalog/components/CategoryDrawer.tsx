import { ChevronDown, Search, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router'
import { useDialogA11y } from '../../../hooks/useDialogA11y'
import { categories, categoryGroups } from '../data/categories'
import { productCountFor } from '../data/products'
import { categoryIconMap } from './categoryIcons'

type CategoryDrawerProps = {
  open: boolean
  onClose: () => void
}

export function CategoryDrawer({ open, onClose }: CategoryDrawerProps) {
  if (!open) {
    return null
  }

  return <DrawerBody onClose={onClose} />
}

function DrawerBody({ onClose }: { onClose: () => void }) {
  const dialogRef = useDialogA11y(onClose)
  const [query, setQuery] = useState('')

  const normalized = query.trim().toLowerCase()
  const matches = categories
    .filter((category) => category.isActive)
    .filter(
      (category) =>
        !normalized ||
        category.name.toLowerCase().includes(normalized) ||
        category.slug.includes(normalized),
    )
    .sort((a, b) => a.sortOrder - b.sortOrder)

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Close categories"
        onClick={onClose}
        className="absolute inset-0 bg-ink/50 backdrop-blur-sm"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="storefront-category-drawer-title"
        tabIndex={-1}
        className="absolute inset-y-0 left-0 flex w-full max-w-sm flex-col bg-card shadow-2xl lg:hidden"
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 id="storefront-category-drawer-title" className="text-base font-bold text-ink">
            Categories
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close categories"
            className="inline-flex h-9 w-9 items-center justify-center rounded-control border border-line text-ink/70 hover:text-ink"
          >
            <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <div className="border-b border-line px-4 py-3">
          <label className="relative block">
            <span className="sr-only">Search categories</span>
            <Search
              aria-hidden="true"
              strokeWidth={1.75}
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search categories…"
              className="w-full rounded-control border border-line bg-surface py-2 pr-3 pl-9 text-sm text-ink placeholder:text-muted/70 focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none"
            />
          </label>
        </div>

        <div className="flex-1 overflow-y-auto p-2.5">
          {categoryGroups.map((group) => {
            const items = matches.filter((category) => category.group === group.id)

            if (items.length === 0) {
              return null
            }

            return (
              <details key={group.id} open={normalized ? true : undefined} className="group border-b border-line/70">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-3 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  {group.name}
                  <ChevronDown
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="h-4 w-4 text-muted transition-transform group-open:rotate-180"
                  />
                </summary>
                <ul className="pb-3">
                  {items.map((category) => {
                    const Icon = categoryIconMap[category.iconName]
                    const count = productCountFor(category.slug)

                    return (
                      <li key={category.id}>
                        <Link
                          to={`/products?category=${category.slug}`}
                          onClick={onClose}
                          className="flex items-center gap-2 rounded-control px-2 py-2 text-sm text-ink/80 hover:bg-surface hover:text-accent"
                        >
                          <Icon
                            className="h-4 w-4 shrink-0 text-muted"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          {category.name}
                          <span className="ml-auto text-[11px] text-muted tabular-nums">
                            {count > 0 ? count : 'Soon'}
                          </span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </details>
            )
          })}

          <Link
            to="/products"
            onClick={onClose}
            className="mt-3 inline-flex text-sm font-semibold text-accent hover:text-accent-strong"
          >
            All products
          </Link>

          {matches.length === 0 ? (
            <p className="py-4 text-sm text-muted">No categories match “{query.trim()}”.</p>
          ) : null}
        </div>

        <div className="flex items-center gap-4 border-t border-line px-4 py-3">
          <NavLink
            to="/account"
            onClick={onClose}
            className="text-sm font-semibold text-ink/70 hover:text-ink"
          >
            Account
          </NavLink>
          <NavLink
            to="/login"
            onClick={onClose}
            className="text-sm font-semibold text-ink/70 hover:text-ink"
          >
            Sign in
          </NavLink>
        </div>
      </div>
    </div>
  )
}
