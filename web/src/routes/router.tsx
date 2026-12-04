import { Suspense } from 'react'
import { createBrowserRouter, redirect } from 'react-router'
import { NotFoundPage } from '../components/ui/NotFoundPage'
import { PageFallback } from '../components/ui/PageFallback'
import AccountHomePage from '../features/account/pages/AccountHomePage'
import AccountOrdersPage from '../features/account/pages/AccountOrdersPage'
import AccountAddressesPage from '../features/account/pages/AccountAddressesPage'
import LoginPage from '../features/auth/pages/LoginPage'
import RegisterPage from '../features/auth/pages/RegisterPage'
import HomePage from '../features/catalog/pages/HomePage'
import ProductsPage from '../features/catalog/pages/ProductsPage'
import AccountLayout from '../layouts/AccountLayout'
import StorefrontLayout from '../layouts/StorefrontLayout'
import { AdminRoute, RequireAuth } from './guards'
import {
  AdminCategoryEditorPage,
  AdminCategoryListPage,
  AdminDashboardPage,
  AdminLayout,
} from './lazy'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <StorefrontLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'products', element: <ProductsPage /> },
      { path: 'categories', loader: () => redirect('/products') },
      {
        path: 'catalog/:slug',
        loader: ({ params }) =>
          redirect(
            params.slug
              ? `/products?category=${encodeURIComponent(params.slug)}`
              : '/products',
          ),
      },
      { path: 'catalog', loader: () => redirect('/products') },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        path: 'account',
        element: <AccountLayout />,
        children: [
          { index: true, element: <AccountHomePage /> },
          { path: 'orders', element: <AccountOrdersPage /> },
          { path: 'addresses', element: <AccountAddressesPage /> },
        ],
      },
    ],
  },
  {
    element: <AdminRoute />,
    children: [
      {
        path: 'admin',
        element: (
          <Suspense fallback={<PageFallback />}>
            <AdminLayout />
          </Suspense>
        ),
        children: [
          {
            index: true,
            element: (
              <Suspense fallback={<PageFallback />}>
                <AdminDashboardPage />
              </Suspense>
            ),
          },
          {
            path: 'categories',
            element: (
              <Suspense fallback={<PageFallback />}>
                <AdminCategoryListPage />
              </Suspense>
            ),
          },
          {
            path: 'categories/new',
            element: (
              <Suspense fallback={<PageFallback />}>
                <AdminCategoryEditorPage />
              </Suspense>
            ),
          },
          {
            path: 'categories/:id',
            element: (
              <Suspense fallback={<PageFallback />}>
                <AdminCategoryEditorPage />
              </Suspense>
            ),
          },
        ],
      },
    ],
  },
])
