import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Tags } from 'lucide-react'
import { Link } from 'react-router'
import { adminCategoryKeys, listCategories } from '../../../api/categories'

const upcoming = [
  {
    title: 'Products',
    body: 'Add products, variants and stock once the product endpoints land. The storefront runs on demo data until then.',
  },
  {
    title: 'Orders',
    body: 'Confirm payment, move orders through the status map, and see what needs shipping today.',
  },
  {
    title: 'Reports',
    body: 'Revenue, profit and low stock, read straight from orders, purchases and the stock ledger.',
  },
]

export default function AdminDashboardPage() {
  const categories = useQuery({
    queryKey: [...adminCategoryKeys.all, 'count'],
    queryFn: () => listCategories({ perPage: 1 }),
  })

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Overview</h1>
        <p className="mt-1 text-sm text-muted">Catalogue maintenance for MG Packaging.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          to="/admin/categories"
          className="rounded-card border border-line bg-card p-5 transition-colors hover:border-accent/50"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Tags className="h-4 w-4 text-accent" aria-hidden="true" />
            Categories
          </div>
          <p className="mt-3 text-3xl font-bold tabular-nums [font-stretch:80%]">
            {categories.data ? categories.data.meta.total : '—'}
          </p>
          <p className="mt-1 text-[13px] text-muted">
            {categories.isError ? 'Could not load the count.' : 'in the catalogue'}
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-semibold text-accent-strong">
            Manage categories
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </Link>

        <div className="rounded-card border border-dashed border-line bg-card p-5">
          <p className="text-sm font-semibold text-ink">Products</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Not available yet — the admin screens appear as soon as the product APIs do.
          </p>
        </div>
      </div>

      <section aria-labelledby="upcoming-heading" className="space-y-3">
        <h2 id="upcoming-heading" className="text-sm font-semibold text-ink">
          Coming next
        </h2>
        <ul className="divide-y divide-line rounded-card border border-line bg-card">
          {upcoming.map((item) => (
            <li key={item.title} className="px-5 py-4">
              <p className="text-sm font-semibold text-ink">{item.title}</p>
              <p className="mt-0.5 text-[13px] leading-relaxed text-muted">{item.body}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
