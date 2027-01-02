import { createBrowserRouter, Navigate } from 'react-router'
import { NotFoundPage } from '../components/ui/NotFoundPage'
import AdminDashboardPage from '../features/admin/pages/AdminDashboardPage'
import AdminNestedPlaceholderPage from '../features/admin/pages/AdminNestedPlaceholderPage'
import AdminPlaceholderPage from '../features/admin/pages/AdminPlaceholderPage'
import LoginPage from '../features/auth/pages/LoginPage'
import AdminLayout from '../layouts/AdminLayout'
import { RequireAuth } from './guards'

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/admin" replace /> },
  { path: '/login', element: <LoginPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        path: 'admin',
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminDashboardPage /> },
          {
            path: 'orders',
            element: (
              <AdminPlaceholderPage
                title="Orders"
                subtitle="Manual orders from chat channels"
              />
            ),
          },
          {
            path: 'orders/new',
            element: (
              <AdminNestedPlaceholderPage
                title="New order"
                subtitle="Nested route placeholder"
                backTo="/admin/orders"
                backLabel="Orders"
                saveLabel="Save order"
              />
            ),
          },
          {
            path: 'products',
            element: (
              <AdminPlaceholderPage
                title="Products"
                subtitle="Catalogue products and variants"
              />
            ),
          },
          {
            path: 'inventory',
            element: (
              <AdminPlaceholderPage
                title="Inventory"
                subtitle="Stock is stored in sheets"
              />
            ),
          },
          {
            path: 'customers',
            element: (
              <AdminPlaceholderPage
                title="Customers"
                subtitle="Search by phone to find a customer"
              />
            ),
          },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
