/**
 * Mock category index until F11 replaces it with `/api/categories`.
 */

export type CategoryGroupId =
  | 'mailers-envelopes'
  | 'boxes-cartons'
  | 'bags-pouches'
  | 'protective-tapes'

export type CategoryIcon = 'mail' | 'box' | 'gift' | 'bag' | 'layers' | 'tape'

export type Category = {
  id: number
  name: string
  slug: string
  group: CategoryGroupId
  iconName: CategoryIcon
  isActive: boolean
  sortOrder: number
  featured: boolean
}

export const categoryGroups: { id: CategoryGroupId; name: string }[] = [
  { id: 'mailers-envelopes', name: 'Mailers & Envelopes' },
  { id: 'boxes-cartons', name: 'Boxes & Cartons' },
  { id: 'bags-pouches', name: 'Bags & Pouches' },
  { id: 'protective-tapes', name: 'Protective & Tapes' },
]

export const categories: Category[] = [
  { id: 1, name: 'Poly Mailers', slug: 'poly-mailers', group: 'mailers-envelopes', iconName: 'mail', isActive: true, sortOrder: 10, featured: true },
  { id: 2, name: 'Bubble Mailers', slug: 'bubble-mailers', group: 'mailers-envelopes', iconName: 'mail', isActive: true, sortOrder: 20, featured: true },
  { id: 3, name: 'Padded Envelopes', slug: 'padded-envelopes', group: 'mailers-envelopes', iconName: 'mail', isActive: true, sortOrder: 30, featured: false },
  { id: 4, name: 'Kraft Mailers', slug: 'kraft-mailers', group: 'mailers-envelopes', iconName: 'mail', isActive: true, sortOrder: 40, featured: true },
  { id: 5, name: 'Paper Envelopes', slug: 'paper-envelopes', group: 'mailers-envelopes', iconName: 'mail', isActive: true, sortOrder: 50, featured: false },
  { id: 6, name: 'Document Envelopes', slug: 'document-envelopes', group: 'mailers-envelopes', iconName: 'mail', isActive: true, sortOrder: 60, featured: false },

  { id: 7, name: 'Shipping Boxes', slug: 'shipping-boxes', group: 'boxes-cartons', iconName: 'box', isActive: true, sortOrder: 70, featured: true },
  { id: 8, name: 'Corrugated Cartons', slug: 'corrugated-cartons', group: 'boxes-cartons', iconName: 'box', isActive: true, sortOrder: 80, featured: false },
  { id: 9, name: 'Gift Boxes', slug: 'gift-boxes', group: 'boxes-cartons', iconName: 'gift', isActive: true, sortOrder: 90, featured: false },
  { id: 10, name: 'Pizza Boxes', slug: 'pizza-boxes', group: 'boxes-cartons', iconName: 'box', isActive: true, sortOrder: 100, featured: false },
  { id: 11, name: 'Moving Boxes', slug: 'moving-boxes', group: 'boxes-cartons', iconName: 'box', isActive: true, sortOrder: 110, featured: false },

  { id: 12, name: 'Plastic Bags', slug: 'plastic-bags', group: 'bags-pouches', iconName: 'bag', isActive: true, sortOrder: 120, featured: true },
  { id: 13, name: 'Courier Bags', slug: 'courier-bags', group: 'bags-pouches', iconName: 'bag', isActive: true, sortOrder: 130, featured: true },
  { id: 14, name: 'Paper Bags', slug: 'paper-bags', group: 'bags-pouches', iconName: 'bag', isActive: true, sortOrder: 140, featured: true },
  { id: 15, name: 'Zip-lock Bags', slug: 'zip-lock-bags', group: 'bags-pouches', iconName: 'bag', isActive: true, sortOrder: 150, featured: false },
  { id: 16, name: 'Stand-up Pouches', slug: 'stand-up-pouches', group: 'bags-pouches', iconName: 'bag', isActive: true, sortOrder: 160, featured: false },
  { id: 17, name: 'Garbage Bags', slug: 'garbage-bags', group: 'bags-pouches', iconName: 'bag', isActive: true, sortOrder: 170, featured: false },

  { id: 18, name: 'Bubble Wrap', slug: 'bubble-wrap', group: 'protective-tapes', iconName: 'layers', isActive: true, sortOrder: 180, featured: false },
  { id: 19, name: 'Stretch Film', slug: 'stretch-film', group: 'protective-tapes', iconName: 'layers', isActive: true, sortOrder: 190, featured: false },
  { id: 20, name: 'Packing Tape', slug: 'packing-tape', group: 'protective-tapes', iconName: 'tape', isActive: true, sortOrder: 200, featured: true },
]

export function categoriesInGroup(group: CategoryGroupId): Category[] {
  return categories
    .filter((category) => category.group === group && category.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder)
}

export function categoryBySlug(slug: string): Category | undefined {
  return categories.find((category) => category.slug === slug)
}

export function groupName(group: CategoryGroupId): string {
  return categoryGroups.find((entry) => entry.id === group)?.name ?? group
}
