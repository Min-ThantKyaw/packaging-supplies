/**
 * Mock catalogue for the D08 home and D09 products pages.
 * F12/F18 replace this with `/api/products`.
 */

export type ProductSize = {
  id: string
  label: string
  widthCm: number
  heightCm: number
  flapCm: number
  popular?: boolean
}

export type ProductColor = {
  id: string
  name: string
  hex: string
}

export type PackTier = {
  pcs: number
  discountPercent: number
}

export type Product = {
  id: string
  name: string
  categorySlug: string
  description: string
  /** Per-piece price at the 50 pcs tier, in kyat. */
  basePrice: number
  thicknessMicron: number
  waterproof: boolean
  tearProof: boolean
  selfSeal: boolean
  sizes: ProductSize[]
  colors: ProductColor[]
}

export type CartLine = {
  id: string
  productId: string
  name: string
  sizeLabel: string
  colorName: string
  colorHex: string
  pcs: number
  unitPrice: number
  packPrice: number
  qty: number
}

export const packTiers: PackTier[] = [
  { pcs: 50, discountPercent: 0 },
  { pcs: 100, discountPercent: 10 },
  { pcs: 500, discountPercent: 25 },
]

export const shipping = {
  fee: 3000,
  freeThreshold: 150000,
}

export function unitPriceFor(basePrice: number, tier: PackTier): number {
  return Math.round(basePrice * (1 - tier.discountPercent / 100))
}

export function packPriceFor(basePrice: number, tier: PackTier): number {
  return unitPriceFor(basePrice, tier) * tier.pcs
}

export function sizeLabel(size: ProductSize): string {
  return `${size.widthCm}×${size.heightCm} cm`
}

export function cartLineFor(
  product: Product,
  size: ProductSize,
  color: ProductColor,
  tier: PackTier,
  qty = 1,
): CartLine {
  return {
    id: `${product.id}:${size.id}:${color.id}:${tier.pcs}`,
    productId: product.id,
    name: product.name,
    sizeLabel: sizeLabel(size),
    colorName: color.name,
    colorHex: color.hex,
    pcs: tier.pcs,
    unitPrice: unitPriceFor(product.basePrice, tier),
    packPrice: packPriceFor(product.basePrice, tier),
    qty,
  }
}

export const products: Product[] = [
  {
    id: 'p-1',
    name: 'Matte Poly Mailers',
    categorySlug: 'poly-mailers',
    description:
      'Waterproof, tear-resistant mailers with a permanent self-seal strip. Matte finish takes marker and labels cleanly.',
    basePrice: 265,
    thicknessMicron: 60,
    waterproof: true,
    tearProof: true,
    selfSeal: true,
    sizes: [
      { id: 's-1-1', label: '17×30 cm', widthCm: 17, heightCm: 30, flapCm: 4 },
      { id: 's-1-2', label: '25×30 cm', widthCm: 25, heightCm: 30, flapCm: 4, popular: true },
      { id: 's-1-3', label: '32×45 cm', widthCm: 32, heightCm: 45, flapCm: 4 },
      { id: 's-1-4', label: '40×55 cm', widthCm: 40, heightCm: 55, flapCm: 4 },
    ],
    colors: [
      { id: 'c-1-1', name: 'Matte Black', hex: '#111827' },
      { id: 'c-1-2', name: 'Pastel Pink', hex: '#F9A8D4' },
      { id: 'c-1-3', name: 'Mint Green', hex: '#A7F3D0' },
      { id: 'c-1-4', name: 'Sky Blue', hex: '#BAE6FD' },
      { id: 'c-1-5', name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'p-2',
    name: 'Clear Poly Mailers',
    categorySlug: 'poly-mailers',
    description:
      'Transparent mailers for retail packs and documents. Same self-seal strip, lighter 50 micron film.',
    basePrice: 210,
    thicknessMicron: 50,
    waterproof: true,
    tearProof: true,
    selfSeal: true,
    sizes: [
      { id: 's-2-1', label: '20×30 cm', widthCm: 20, heightCm: 30, flapCm: 4 },
      { id: 's-2-2', label: '25×35 cm', widthCm: 25, heightCm: 35, flapCm: 4, popular: true },
      { id: 's-2-3', label: '30×40 cm', widthCm: 30, heightCm: 40, flapCm: 4 },
    ],
    colors: [
      { id: 'c-2-1', name: 'Clear', hex: '#F1F5F9' },
      { id: 'c-2-2', name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'p-3',
    name: 'Bubble Mailers',
    categorySlug: 'bubble-mailers',
    description:
      'Padded mailers with a bubble lining for fragile goods. Lightweight, waterproof outer layer, strong self-seal.',
    basePrice: 420,
    thicknessMicron: 80,
    waterproof: true,
    tearProof: true,
    selfSeal: true,
    sizes: [
      { id: 's-3-1', label: '20×25 cm', widthCm: 20, heightCm: 25, flapCm: 4 },
      { id: 's-3-2', label: '25×35 cm', widthCm: 25, heightCm: 35, flapCm: 4, popular: true },
    ],
    colors: [
      { id: 'c-3-1', name: 'Pure White', hex: '#FFFFFF' },
      { id: 'c-3-2', name: 'Kraft Brown', hex: '#C8A27A' },
      { id: 'c-3-3', name: 'Pastel Pink', hex: '#F9A8D4' },
    ],
  },
  {
    id: 'p-4',
    name: 'Courier Bags',
    categorySlug: 'courier-bags',
    description:
      'Heavy-duty courier bags for daily dispatch. Opaque, waterproof and built for repeated handling.',
    basePrice: 180,
    thicknessMicron: 70,
    waterproof: true,
    tearProof: true,
    selfSeal: true,
    sizes: [
      { id: 's-4-1', label: '25×35 cm', widthCm: 25, heightCm: 35, flapCm: 4 },
      { id: 's-4-2', label: '32×45 cm', widthCm: 32, heightCm: 45, flapCm: 4, popular: true },
      { id: 's-4-3', label: '40×55 cm', widthCm: 40, heightCm: 55, flapCm: 4 },
    ],
    colors: [
      { id: 'c-4-1', name: 'Slate Grey', hex: '#64748B' },
      { id: 'c-4-2', name: 'Matte Black', hex: '#111827' },
      { id: 'c-4-3', name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'p-5',
    name: 'Kraft Mailers',
    categorySlug: 'kraft-mailers',
    description:
      'Paper mailers with a natural kraft finish. Recyclable, printable, and still waterproof-lined inside.',
    basePrice: 190,
    thicknessMicron: 90,
    waterproof: false,
    tearProof: true,
    selfSeal: true,
    sizes: [
      { id: 's-5-1', label: '17×30 cm', widthCm: 17, heightCm: 30, flapCm: 4 },
      { id: 's-5-2', label: '25×30 cm', widthCm: 25, heightCm: 30, flapCm: 4, popular: true },
      { id: 's-5-3', label: '32×45 cm', widthCm: 32, heightCm: 45, flapCm: 4 },
    ],
    colors: [
      { id: 'c-5-1', name: 'Kraft Brown', hex: '#C8A27A' },
      { id: 'c-5-2', name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'p-6',
    name: 'Kraft Paper Bags',
    categorySlug: 'paper-bags',
    description:
      'Flat paper bags for counters and takeaway. Strong twisted handles, available in kraft or white.',
    basePrice: 150,
    thicknessMicron: 0,
    waterproof: false,
    tearProof: false,
    selfSeal: false,
    sizes: [
      { id: 's-6-1', label: '18×22 cm', widthCm: 18, heightCm: 22, flapCm: 3 },
      { id: 's-6-2', label: '25×30 cm', widthCm: 25, heightCm: 30, flapCm: 3, popular: true },
    ],
    colors: [
      { id: 'c-6-1', name: 'Kraft Brown', hex: '#C8A27A' },
      { id: 'c-6-2', name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
]

export function productsInCategory(slug: string): Product[] {
  return products.filter((product) => product.categorySlug === slug)
}

export function productCountFor(slug: string): number {
  return productsInCategory(slug).length
}

/** Cheapest 50-piece pack in a category, or null when it has no products yet. */
export function fromPriceFor(slug: string): number | null {
  const items = productsInCategory(slug)

  if (items.length === 0) {
    return null
  }

  return Math.min(...items.map((product) => product.basePrice * packTiers[0].pcs))
}
