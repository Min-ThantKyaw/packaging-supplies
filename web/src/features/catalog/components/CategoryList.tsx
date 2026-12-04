import { Package } from 'lucide-react'
import { categories, categoryGroups } from '../data/categories'
import { productCountFor, products } from '../data/products'
import { categoryIconMap } from './categoryIcons'

type CategoryListProps = {
  active: string
  onSelect: (slug: string) => void
  query?: string
}

/**
 * One category list for the desktop sidebar and the mobile drawer. Counts are
 * derived from the mock products, so a category with nothing in it says so.
 */
export function CategoryList({ active, onSelect, query = '' }: CategoryListProps) {
  const normalized = query.trim().toLowerCase()
  const activeCategories = categories
    .filter((category) => category.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .filter(
      (category) =>
        !normalized ||
        category.name.toLowerCase().includes(normalized) ||
        category.slug.includes(normalized),
    )

  return (
    <nav aria-label="Product categories">
      <ul>
        <li>
          <button
            type="button"
            onClick={() => onSelect('all')}
            aria-pressed={active === 'all'}
            className={`flex w-full items-center gap-2.5 rounded-control px-2 py-2 text-left text-sm transition-colors ${
              active === 'all'
                ? 'bg-accent-soft font-semibold text-accent-strong'
                : 'font-medium text-ink/80 hover:bg-surface'
            }`}
          >
            <span
              className={`grid h-7 w-7 shrink-0 place-items-center rounded-control ${
                active === 'all' ? 'bg-accent text-white' : 'bg-surface text-muted'
              }`}
            >
              <Package className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </span>
            All products
            <span className="ml-auto text-[11px] font-normal text-muted tabular-nums">
              {products.length}
            </span>
          </button>
        </li>
      </ul>

      {categoryGroups.map((group) => {
        const items = activeCategories.filter((category) => category.group === group.id)

        if (items.length === 0) {
          return null
        }

        return (
          <div key={group.id} className="mt-4">
            <h2 className="px-2 text-[11px] font-semibold tracking-wider text-muted uppercase">
              {group.name}
            </h2>
            <ul className="mt-1">
              {items.map((category) => {
                const Icon = categoryIconMap[category.iconName]
                const count = productCountFor(category.slug)
                const isActive = active === category.slug

                return (
                  <li key={category.id}>
                    <button
                      type="button"
                      onClick={() => onSelect(category.slug)}
                      aria-pressed={isActive}
                      className={`flex w-full items-center gap-2.5 rounded-control px-2 py-1.5 text-left text-[13px] transition-colors ${
                        isActive
                          ? 'bg-accent-soft font-semibold text-accent-strong'
                          : 'text-ink/80 hover:bg-surface'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${isActive ? 'text-accent' : 'text-muted'}`}
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span className="truncate">{category.name}</span>
                      <span className="ml-auto text-[11px] font-normal text-muted tabular-nums">
                        {count > 0 ? count : 'Soon'}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        )
      })}

      {activeCategories.length === 0 ? (
        <p className="mt-4 px-2 text-sm text-muted">No categories match “{query.trim()}”.</p>
      ) : null}
    </nav>
  )
}
