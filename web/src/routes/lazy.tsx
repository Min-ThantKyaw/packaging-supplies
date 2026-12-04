import { lazy } from 'react'

// The admin shell and its pages live in separate chunks from the storefront.
export const AdminLayout = lazy(() => import('../layouts/AdminLayout'))
export const AdminDashboardPage = lazy(() => import('../features/admin/pages/AdminDashboardPage'))
export const AdminCategoryListPage = lazy(
  () => import('../features/admin/categories/pages/CategoryListPage'),
)
export const AdminCategoryEditorPage = lazy(
  () => import('../features/admin/categories/pages/CategoryEditorPage'),
)
