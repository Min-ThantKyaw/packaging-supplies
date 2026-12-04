import { ChevronDown, Package, Search } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { categories, categoryGroups } from '../data/categories'
import { productCountFor } from '../data/products'
import { categoryIconMap } from './categoryIcons'

/**
 * Desktop category dropdown with an inline filter. The mobile equivalent is
 * `CategoryDrawer`; this component is hidden below `lg`.
 */
export function CategoryMenu() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) {
      return
    }

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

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

  function close() {
    setOpen(false)
    setQuery('')
  }

  return (
    <div ref={rootRef} className="relative hidden lg:block">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="storefront-category-menu"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex items-center gap-2 rounded-control border border-line bg-card px-3 py-2 text-sm font-semibold text-ink transition-colors hover:border-muted/40"
      >
        <Package className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        Categories
        <ChevronDown
          aria-hidden="true"
          strokeWidth={1.75}
          className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open ? (
        <div
          id="storefront-category-menu"
          className="absolute top-full left-0 z-40 mt-2 w-[min(46rem,calc(100vw-3rem))] overflow-hidden rounded-card border border-line bg-card shadow-xl"
        >
          <div className="border-b border-line p-3">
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

          <div className="grid gap-5 p-4 sm:grid-cols-2">
            {categoryGroups.map((group) => {
              const items = matches.filter((category) => category.group === group.id)

              if (items.length === 0) {
                return null
              }

              return (
                <section key={group.id}>
                  <h2 className="text-[11px] font-semibold tracking-wider text-muted uppercase">
                    {group.name}
                  </h2>
                  <ul className="mt-1.5">
                    {items.map((category) => {
                      const Icon = categoryIconMap[category.iconName]
                      const count = productCountFor(category.slug)

                      return (
                        <li key={category.id}>
                          <Link
                            to={`/products?category=${category.slug}`}
                            onClick={close}
                            className="flex w-full items-center gap-2 rounded-control px-2 py-1.5 text-left text-[13px] text-ink/80 hover:bg-surface hover:text-accent"
                          >
                            <Icon
                              className="h-4 w-4 shrink-0 text-muted"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            <span className="truncate">{category.name}</span>
                            <span className="ml-auto text-[11px] text-muted tabular-nums">
                              {count > 0 ? count : 'Soon'}
                            </span>
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                </section>
              )
            })}
          </div>

          {matches.length === 0 ? (
            <p className="px-4 pb-4 text-sm text-muted">
              No categories match “{query.trim()}”.
            </p>
          ) : null}

          <div className="flex items-center justify-between gap-3 border-t border-line bg-surface px-4 py-3">
            <p className="text-xs text-muted">
              {categories.filter((category) => category.isActive).length} categories
            </p>
            <Link
              to="/products"
              onClick={close}
              className="text-sm font-semibold text-accent hover:text-accent-strong"
            >
              View all products
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  )
}
