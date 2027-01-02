import { Boxes, ClipboardList, LayoutDashboard, Package, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type AdminNavItem = {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

export const adminNavItems: AdminNavItem[] = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { to: '/admin/customers', label: 'Customers', icon: Users },
]

export function adminSectionForPath(pathname: string): AdminNavItem | undefined {
  return adminNavItems
    .filter((item) =>
      item.end
        ? pathname === item.to
        : pathname === item.to || pathname.startsWith(`${item.to}/`),
    )
    .sort((a, b) => b.to.length - a.to.length)[0]
}

export function adminIsNested(pathname: string): boolean {
  const section = adminSectionForPath(pathname)
  return Boolean(section && pathname !== section.to)
}

export function adminPageTitle(pathname: string): string {
  if (pathname === '/admin/orders/new') {
    return 'New order'
  }

  if (pathname.startsWith('/admin/orders/')) {
    return 'Order'
  }

  if (pathname === '/admin/products/new') {
    return 'New product'
  }

  if (pathname.startsWith('/admin/products/')) {
    return 'Product'
  }

  return adminSectionForPath(pathname)?.label ?? 'Admin'
}
