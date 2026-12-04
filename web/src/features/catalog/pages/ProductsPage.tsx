import { Menu } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router'
import { categories } from '../data/categories'
import { products, type Product } from '../data/products'
import { CatalogProductCard } from '../components/CatalogProductCard'
import { CategoryDrawer } from '../components/CategoryDrawer'
import { CategorySidebar } from '../components/CategorySidebar'
import { ProductQuickView } from '../components/ProductQuickView'

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [quickView, setQuickView] = useState<Product | null>(null)
  const [categoriesOpen, setCategoriesOpen] = useState(false)

  const closeQuickView = useCallback(() => setQuickView(null), [])
  const closeCategories = useCallback(() => setCategoriesOpen(false), [])

  const requested = searchParams.get('category') ?? 'all'
  const effective =
    requested === 'all' ||
    categories.some((category) => category.slug === requested && category.isActive)
      ? requested
      : 'all'

  const filteredProducts =
    effective === 'all'
      ? products
      : products.filter((product) => product.categorySlug === effective)

  const activeName = categories.find((category) => category.slug === effective)?.name

  function chooseCategory(slug: string) {
    setSearchParams(slug === 'all' ? {} : { category: slug })
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink [font-stretch:92%] sm:text-3xl">
            Products
          </h1>
          <p className="mt-1 text-sm text-muted">
            {filteredProducts.length} product{filteredProducts.length === 1 ? '' : 's'}
            {effective === 'all' ? ' across all categories' : ` in ${activeName}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setCategoriesOpen(true)}
            className="inline-flex items-center gap-2 rounded-control border border-line bg-card px-3 py-2 text-sm font-semibold text-ink/80 hover:border-muted/40 lg:hidden"
          >
            <Menu className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Categories
          </button>

          {effective !== 'all' ? (
            <button
              type="button"
              onClick={() => chooseCategory('all')}
              className="text-sm font-semibold text-accent hover:text-accent-strong"
            >
              Show all products
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-6 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-6">
        <CategorySidebar active={effective} onSelect={chooseCategory} />

        <div>
          {filteredProducts.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <CatalogProductCard
                  key={product.id}
                  product={product}
                  categoryName={
                    categories.find((category) => category.slug === product.categorySlug)?.name ??
                    'Packaging'
                  }
                  onView={setQuickView}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-card border border-dashed border-line bg-card px-5 py-10 text-center">
              <p className="text-sm text-muted">
                No products in {activeName ?? 'this category'} yet.
              </p>
              <button
                type="button"
                onClick={() => chooseCategory('all')}
                className="mt-3 text-sm font-semibold text-accent hover:text-accent-strong"
              >
                Show all products
              </button>
            </div>
          )}
        </div>
      </div>

      <CategoryDrawer open={categoriesOpen} onClose={closeCategories} />

      {quickView ? (
        <ProductQuickView
          key={quickView.id}
          product={quickView}
          categoryName={
            categories.find((category) => category.slug === quickView.categorySlug)?.name ??
            'Packaging'
          }
          onClose={closeQuickView}
        />
      ) : null}
    </div>
  )
}
