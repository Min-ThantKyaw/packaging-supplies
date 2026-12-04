import { client } from './client'

export type CategoryGroupId =
  | 'mailers-envelopes'
  | 'boxes-cartons'
  | 'bags-pouches'
  | 'protective-tapes'

export type AdminCategory = {
  id: number
  name: string
  slug: string
  group: CategoryGroupId
  group_label: string
  description: string | null
  image_url: string | null
  is_active: boolean
  is_featured: boolean
  sort_order: number
  created_at: string | null
  updated_at: string | null
}

export type CategoryPage = {
  data: AdminCategory[]
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
}

export type CategoryQuery = {
  search?: string
  group?: CategoryGroupId | ''
  /** '0' or '1'; empty string means "any status". */
  isActive?: '' | '0' | '1'
  page?: number
  perPage?: number
}

export type CategoryPayload = {
  name: string
  group: CategoryGroupId
  description: string | null
  is_active: boolean
  is_featured: boolean
  sort_order: number
  slug?: string
}

export const adminCategoryKeys = {
  all: ['admin', 'categories'] as const,
  list: (query: CategoryQuery) => [...adminCategoryKeys.all, 'list', query] as const,
  detail: (id: number) => [...adminCategoryKeys.all, 'detail', id] as const,
}

function toParams(query: CategoryQuery): Record<string, string | number> {
  const params: Record<string, string | number> = { per_page: query.perPage ?? 20 }

  if (query.search) {
    params.search = query.search
  }
  if (query.group) {
    params.group = query.group
  }
  if (query.isActive !== undefined && query.isActive !== '') {
    params.is_active = query.isActive
  }
  if (query.page !== undefined) {
    params.page = query.page
  }

  return params
}

export async function listCategories(query: CategoryQuery = {}): Promise<CategoryPage> {
  const { data } = await client.get<CategoryPage>('/admin/categories', { params: toParams(query) })

  return data
}

export async function getCategory(id: number): Promise<AdminCategory> {
  const { data } = await client.get<{ data: AdminCategory }>(`/admin/categories/${id}`)

  return data.data
}

export async function createCategory(payload: CategoryPayload): Promise<AdminCategory> {
  const { data } = await client.post<{ data: AdminCategory }>('/admin/categories', payload)

  return data.data
}

export async function updateCategory(
  id: number,
  payload: Partial<CategoryPayload>,
): Promise<AdminCategory> {
  const { data } = await client.patch<{ data: AdminCategory }>(
    `/admin/categories/${id}`,
    payload,
  )

  return data.data
}

export async function deleteCategory(id: number): Promise<void> {
  await client.delete(`/admin/categories/${id}`)
}

/** Rewrites sort_order to 10, 20, 30 … in the order the ids arrive. */
export async function reorderCategories(ids: number[]): Promise<AdminCategory[]> {
  const { data } = await client.patch<{ data: AdminCategory[] }>(
    '/admin/categories/reorder',
    { ids },
  )

  return data.data
}
