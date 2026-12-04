import { z } from 'zod'
import type { CategoryGroupId } from '../../../api/categories'

export const CATEGORY_GROUPS: { id: CategoryGroupId; label: string }[] = [
  { id: 'mailers-envelopes', label: 'Mailers & Envelopes' },
  { id: 'boxes-cartons', label: 'Boxes & Cartons' },
  { id: 'bags-pouches', label: 'Bags & Pouches' },
  { id: 'protective-tapes', label: 'Protective & Tapes' },
]

const groupIds = [
  'mailers-envelopes',
  'boxes-cartons',
  'bags-pouches',
  'protective-tapes',
] as const

export const categoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter a name.')
    .max(80, 'Use 80 characters or fewer.'),
  group: z.enum(groupIds),
  description: z.string().max(1000, 'Use 1000 characters or fewer.'),
  slug: z
    .string()
    .trim()
    .max(80, 'Use 80 characters or fewer.')
    .refine(
      (value) => value === '' || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value),
      'Use lowercase letters, numbers and single hyphens.',
    ),
  sortOrder: z
    .number({ message: 'Use a whole number.' })
    .int('Use a whole number.')
    .min(0, 'Use 0 or more.')
    .max(100000, 'Use 100000 or less.'),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
})

export type CategoryFormValues = z.infer<typeof categoryFormSchema>

/** Form values → the snake_case body the API expects. Empty description is null. */
export function toCategoryPayload(values: CategoryFormValues) {
  const description = values.description.trim()
  const slug = values.slug.trim()

  return {
    name: values.name.trim(),
    group: values.group,
    description: description === '' ? null : description,
    is_active: values.isActive,
    is_featured: values.isFeatured,
    sort_order: values.sortOrder,
    ...(slug === '' ? {} : { slug }),
  }
}
