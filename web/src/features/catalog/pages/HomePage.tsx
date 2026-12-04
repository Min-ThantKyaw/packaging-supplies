import { useCallback, useState } from 'react'
import { Link } from 'react-router'
import { CatalogProductCard } from '../components/CatalogProductCard'
import { HomeHero } from '../components/HomeHero'
import { ProductQuickView } from '../components/ProductQuickView'
import { categoryBySlug } from '../data/categories'
import { products, type Product } from '../data/products'

export default function HomePage() {
  const [quickView, setQuickView] = useState<Product | null>(null)
  const closeQuickView = useCallback(() => setQuickView(null), [])

  function scrollToProducts() {
    document.getElementById('best-sellers')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div>
      <HomeHero onBrowse={scrollToProducts} onBulk={scrollToProducts} />

      <section
        id="best-sellers"
        aria-labelledby="best-sellers-heading"
        className="mt-10 scroll-mt-24 sm:mt-14"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="best-sellers-heading"
              className="text-2xl font-bold tracking-tight text-ink [font-stretch:92%] sm:text-3xl"
            >
              Best sellers
            </h2>
            <p className="mt-1 text-sm text-muted">
              {products.length} products · bulk tiers on every card
            </p>
          </div>

          <Link to="/products" className="text-sm font-semibold text-accent hover:text-accent-strong">
            View all products
          </Link>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <CatalogProductCard
              key={product.id}
              product={product}
              categoryName={
                categoryBySlug(product.categorySlug)?.name ?? 'Packaging'
              }
              onView={setQuickView}
            />
          ))}
        </div>
      </section>

      {quickView ? (
        <ProductQuickView
          key={quickView.id}
          product={quickView}
          categoryName={categoryBySlug(quickView.categorySlug)?.name ?? 'Packaging'}
          onClose={closeQuickView}
        />
      ) : null}
    </div>
  )
}
