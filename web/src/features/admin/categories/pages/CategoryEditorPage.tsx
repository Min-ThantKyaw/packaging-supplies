import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import { adminCategoryKeys, getCategory } from '../../../../api/categories'
import { QueryErrorPanel } from '../../components/QueryErrorPanel'
import { CategoryForm } from '../components/CategoryForm'

export default function CategoryEditorPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const categoryId = id === undefined ? null : Number(id)
  const validId = categoryId !== null && Number.isInteger(categoryId) && categoryId > 0

  const query = useQuery({
    queryKey: adminCategoryKeys.detail(categoryId ?? 0),
    queryFn: () => getCategory(categoryId as number),
    enabled: validId,
  })

  const backToList = () => navigate('/admin/categories', { replace: true })

  return (
    <div className="space-y-6">
      <header>
        <Link
          to="/admin/categories"
          className="text-[13px] font-medium text-muted transition-colors hover:text-ink"
        >
          ← Categories
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">
          {query.data ? `Edit ${query.data.name}` : id === undefined ? 'New category' : 'Category'}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {id === undefined
            ? 'Name and group are required; the slug is generated for you.'
            : 'Renaming keeps the slug, so links already in the wild keep working.'}
        </p>
      </header>

      {id !== undefined && !validId ? (
        <QueryErrorPanel
          message="That category id is not valid."
          onRetry={() => navigate('/admin/categories', { replace: true })}
        />
      ) : id !== undefined && query.isPending ? (
        <div className="max-w-2xl space-y-4" aria-hidden="true">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-16 animate-pulse rounded-card bg-card ring-1 ring-line ring-inset" />
          ))}
        </div>
      ) : id !== undefined && query.isError ? (
        <QueryErrorPanel
          message={query.error instanceof Error ? query.error.message : 'Could not load the category.'}
          onRetry={() => void query.refetch()}
        />
      ) : (
        <CategoryForm category={query.data} onSaved={backToList} />
      )}
    </div>
  )
}
