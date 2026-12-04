import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import {
  adminCategoryKeys,
  listCategories,
  reorderCategories,
  updateCategory,
  type AdminCategory,
  type CategoryGroupId,
  type CategoryPage,
} from '../../../../api/categories'
import { buttonPrimary, buttonQuiet } from '../../../../components/ui/button'
import { inputClass } from '../../../../components/ui/field'
import { useDebouncedValue } from '../../../../hooks/useDebouncedValue'
import { QueryErrorPanel } from '../../components/QueryErrorPanel'
import { DeleteCategoryDialog } from '../components/DeleteCategoryDialog'
import { CATEGORY_GROUPS } from '../schemas'

const PER_PAGE = 50

const iconButton =
  'inline-flex h-8 w-8 items-center justify-center rounded-control border border-line bg-card text-ink/70 transition-colors hover:bg-surface hover:text-ink disabled:pointer-events-none disabled:opacity-40'

export default function CategoryListPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [group, setGroup] = useState<CategoryGroupId | ''>('')
  const [status, setStatus] = useState<'' | '0' | '1'>('')
  const [page, setPage] = useState(1)
  const [deleting, setDeleting] = useState<AdminCategory | null>(null)
  const [announcement, setAnnouncement] = useState('')

  const debouncedSearch = useDebouncedValue(search)
  const params = {
    search: debouncedSearch.trim(),
    group,
    isActive: status,
    page,
    perPage: PER_PAGE,
  }
  const queryKey = adminCategoryKeys.list(params)

  const query = useQuery({
    queryKey,
    queryFn: () => listCategories(params),
    placeholderData: keepPreviousData,
  })

  const data = query.data
  const categories = data?.data ?? []
  const hasFilters = search.trim() !== '' || group !== '' || status !== ''
  const canReorder =
    data !== undefined && data.meta.last_page === 1 && !hasFilters && categories.length > 1
  // Someone else may have emptied this page; offer a way back rather than lying.
  const pageIsEmpty = data !== undefined && data.meta.total > 0 && categories.length === 0

  const toggleActive = useMutation({
    mutationFn: (category: AdminCategory) =>
      updateCategory(category.id, { is_active: !category.is_active }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: adminCategoryKeys.all }),
  })

  const reorder = useMutation({
    mutationFn: reorderCategories,
    onMutate: async (ids: number[]) => {
      await queryClient.cancelQueries({ queryKey: adminCategoryKeys.all })
      const previous = queryClient.getQueryData<CategoryPage>(queryKey)

      if (previous) {
        const byId = new Map(previous.data.map((category) => [category.id, category]))
        const ordered = ids.flatMap((id, index) => {
          const category = byId.get(id)

          return category ? [{ ...category, sort_order: (index + 1) * 10 }] : []
        })

        queryClient.setQueryData(queryKey, { ...previous, data: ordered })
      }

      return { previous }
    },
    onError: (_error, _ids, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous)
      }
      setAnnouncement('Could not save the new order.')
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: adminCategoryKeys.all }),
  })

  function move(category: AdminCategory, direction: -1 | 1) {
    const ids = categories.map((entry) => entry.id)
    const index = ids.indexOf(category.id)
    const target = index + direction

    if (index < 0 || target < 0 || target >= ids.length) {
      return
    }

    ;[ids[index], ids[target]] = [ids[target], ids[index]]
    setAnnouncement(`Moved ${category.name} ${direction === -1 ? 'up' : 'down'}.`)
    reorder.mutate(ids)
  }

  function clearFilters() {
    setSearch('')
    setGroup('')
    setStatus('')
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Categories</h1>
          <p className="mt-1 text-sm text-muted">
            {data
              ? `${data.meta.total} ${data.meta.total === 1 ? 'category' : 'categories'} in the catalogue`
              : 'Loading…'}
          </p>
        </div>

        <Link to="/admin/categories/new" className={buttonPrimary}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          New category
        </Link>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-[220px] flex-1">
          <label htmlFor="category-search" className="sr-only">
            Search categories
          </label>
          <input
            id="category-search"
            type="search"
            placeholder="Search name or slug"
            className={inputClass}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
          />
        </div>

        <div>
          <label htmlFor="category-group-filter" className="sr-only">
            Group
          </label>
          <select
            id="category-group-filter"
            className={inputClass}
            value={group}
            onChange={(event) => {
              setGroup(event.target.value as CategoryGroupId | '')
              setPage(1)
            }}
          >
            <option value="">All groups</option>
            {CATEGORY_GROUPS.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="category-status-filter" className="sr-only">
            Status
          </label>
          <select
            id="category-status-filter"
            className={inputClass}
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as '' | '0' | '1')
              setPage(1)
            }}
          >
            <option value="">Any status</option>
            <option value="1">Active</option>
            <option value="0">Inactive</option>
          </select>
        </div>

        {hasFilters ? (
          <button type="button" onClick={clearFilters} className={buttonQuiet}>
            Clear
          </button>
        ) : null}
      </div>

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      {query.isError ? (
        <QueryErrorPanel
          message={query.error instanceof Error ? query.error.message : 'Something went wrong.'}
          onRetry={() => void query.refetch()}
        />
      ) : query.isPending ? (
        <TableSkeleton />
      ) : categories.length === 0 ? (
        <div className="rounded-card border border-dashed border-line bg-card px-6 py-12 text-center">
          <p className="text-sm font-semibold text-ink">
            {pageIsEmpty
              ? 'This page is empty'
              : hasFilters
                ? 'No categories match those filters'
                : 'No categories yet'}
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted">
            {pageIsEmpty
              ? 'The list changed while you were here.'
              : hasFilters
                ? 'Try a different search, group or status.'
                : 'Add the first category so products have somewhere to live.'}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {pageIsEmpty ? (
              <button type="button" onClick={() => setPage(1)} className={buttonQuiet}>
                Go to the first page
              </button>
            ) : null}
            {hasFilters ? (
              <button type="button" onClick={clearFilters} className={buttonQuiet}>
                Clear filters
              </button>
            ) : null}
            {!pageIsEmpty ? (
              <Link to="/admin/categories/new" className={buttonPrimary}>
                New category
              </Link>
            ) : null}
          </div>
        </div>
      ) : (
        <>
          {!hasFilters && data && data.meta.last_page > 1 ? (
            <p className="text-[13px] text-muted">
              Order changes are available when every category fits on one page.
            </p>
          ) : null}

          <div
            aria-busy={query.isFetching}
            className="overflow-x-auto rounded-card border border-line bg-card"
          >
            <table className="w-full border-collapse text-sm">
              <caption className="sr-only">
                Categories, ordered the way the storefront shows them
              </caption>
              <thead>
                <tr className="border-b border-line text-left text-xs text-muted">
                  <th scope="col" className="px-4 py-3 font-medium">
                    Category
                  </th>
                  <th scope="col" className="hidden px-4 py-3 font-medium sm:table-cell">
                    Group
                  </th>
                  <th scope="col" className="hidden px-4 py-3 font-medium sm:table-cell">
                    Featured
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Active
                  </th>
                  <th scope="col" className="hidden px-4 py-3 font-medium md:table-cell">
                    Order
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-line">
                {categories.map((category, index) => {
                  const toggling =
                    toggleActive.isPending && toggleActive.variables?.id === category.id

                  return (
                    <tr key={category.id}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-ink">{category.name}</p>
                        <p className="font-mono text-[12px] text-muted">{category.slug}</p>
                        {category.is_featured ? (
                          <span className="mt-1.5 inline-block rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-accent-strong sm:hidden">
                            Featured
                          </span>
                        ) : null}
                      </td>

                      <td className="hidden px-4 py-3 text-ink/70 sm:table-cell">
                        {category.group_label}
                      </td>

                      <td className="hidden px-4 py-3 sm:table-cell">
                        {category.is_featured ? (
                          <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-strong">
                            Featured
                          </span>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={category.is_active}
                          aria-label={`${category.name} active`}
                          disabled={toggling}
                          onClick={() => toggleActive.mutate(category)}
                          className={`relative h-6 w-11 rounded-full transition-colors disabled:opacity-60 ${
                            category.is_active ? 'bg-accent-strong' : 'bg-line'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                              category.is_active ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </td>

                      <td className="hidden px-4 py-3 md:table-cell">
                        <div className="flex gap-1">
                          <button
                            type="button"
                            aria-label={`Move ${category.name} up`}
                            disabled={!canReorder || index === 0 || reorder.isPending}
                            onClick={() => move(category, -1)}
                            className={iconButton}
                          >
                            <ArrowUp className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Move ${category.name} down`}
                            disabled={
                              !canReorder || index === categories.length - 1 || reorder.isPending
                            }
                            onClick={() => move(category, 1)}
                            className={iconButton}
                          >
                            <ArrowDown className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-3">
                          <Link
                            to={`/admin/categories/${category.id}`}
                            aria-label={`Edit ${category.name}`}
                            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink hover:text-accent-strong"
                          >
                            <Pencil className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                            <span className="hidden sm:inline">Edit</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleting(category)}
                            aria-label={`Delete ${category.name}`}
                            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-danger hover:underline"
                          >
                            <Trash2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                            <span className="hidden sm:inline">Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {data && data.meta.last_page > 1 ? (
            <nav
              aria-label="Pagination"
              className="flex flex-wrap items-center justify-between gap-3 text-sm"
            >
              <p className="text-muted">
                Page {data.meta.current_page} of {data.meta.last_page}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  className={buttonQuiet}
                  disabled={data.meta.current_page <= 1 || query.isFetching}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                >
                  Previous
                </button>
                <button
                  type="button"
                  className={buttonQuiet}
                  disabled={data.meta.current_page >= data.meta.last_page || query.isFetching}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                </button>
              </div>
            </nav>
          ) : null}
        </>
      )}

      {deleting ? (
        <DeleteCategoryDialog
          category={deleting}
          onClose={() => setDeleting(null)}
          onDeleted={() => {
            setDeleting(null)

            // Keep the table populated: stepping back is an event, not an effect.
            if (categories.length === 1 && page > 1) {
              setPage(page - 1)
            }
          }}
        />
      ) : null}
    </div>
  )
}

function TableSkeleton() {
  return (
    <div className="overflow-hidden rounded-card border border-line bg-card" aria-hidden="true">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="flex animate-pulse items-center gap-4 border-b border-line px-4 py-4 last:border-b-0"
        >
          <div className="h-4 w-1/3 rounded bg-line/70" />
          <div className="h-4 w-1/5 rounded bg-line/50" />
          <div className="ml-auto h-4 w-24 rounded bg-line/50" />
        </div>
      ))}
    </div>
  )
}
