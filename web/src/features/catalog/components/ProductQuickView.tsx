import { Droplets, Link2, ShieldCheck, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { buttonQuiet } from '../../../components/ui/button'
import { formatMoney } from '../../../lib/money'
import { useDialogA11y } from '../../../hooks/useDialogA11y'
import { packTiers, sizeLabel, unitPriceFor, type Product } from '../data/products'
import { Blueprint } from './Blueprint'
import { MailerPreview } from './MailerPreview'

type ProductQuickViewProps = {
  product: Product
  categoryName: string
  onClose: () => void
}

/**
 * Read-only product preview: size, colour, dimensions and pack pricing.
 * Ordering (quantity, cart) arrives with F22.
 */
export function ProductQuickView({ product, categoryName, onClose }: ProductQuickViewProps) {
  const dialogRef = useDialogA11y(onClose)
  const [sizeId, setSizeId] = useState(
    product.sizes.find((size) => size.popular)?.id ?? product.sizes[0]?.id ?? '',
  )
  const [colorId, setColorId] = useState(product.colors[0]?.id ?? '')
  const [tierPcs, setTierPcs] = useState(100)

  const size = product.sizes.find((entry) => entry.id === sizeId) ?? product.sizes[0]
  const color = product.colors.find((entry) => entry.id === colorId) ?? product.colors[0]
  const tier = packTiers.find((entry) => entry.pcs === tierPcs) ?? packTiers[0]

  if (!size || !color) {
    return null
  }

  const unitPrice = unitPriceFor(product.basePrice, tier)

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label="Close product details"
        onClick={onClose}
        className="absolute inset-0 bg-ink/50 backdrop-blur-sm"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-quick-view-title"
        tabIndex={-1}
        className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-card bg-card sm:max-w-4xl sm:rounded-card"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-3 right-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-card text-ink/70 hover:text-ink"
        >
          <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </button>

        <div className="grid md:grid-cols-2">
          <div className="bg-surface p-6 sm:p-8">
            <MailerPreview color={color.hex} className="mx-auto max-w-[240px]" />

            <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Colour">
              {product.colors.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setColorId(entry.id)}
                  aria-pressed={entry.id === color.id}
                  className={`flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                    entry.id === color.id
                      ? 'border-accent bg-card text-accent-strong'
                      : 'border-line bg-card text-ink/70 hover:border-muted/40'
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-line"
                    style={{ backgroundColor: entry.hex }}
                  />
                  {entry.name}
                </button>
              ))}
            </div>

            <ul className="mt-6 flex flex-wrap gap-2 text-xs text-ink/70">
              {product.thicknessMicron > 0 ? (
                <li className="rounded-control border border-line bg-card px-2 py-1 font-medium">
                  {product.thicknessMicron} micron
                </li>
              ) : null}
              {product.waterproof ? (
                <li className="inline-flex items-center gap-1 rounded-control border border-line bg-card px-2 py-1">
                  <Droplets className="h-3.5 w-3.5" aria-hidden="true" /> Waterproof
                </li>
              ) : null}
              {product.tearProof ? (
                <li className="inline-flex items-center gap-1 rounded-control border border-line bg-card px-2 py-1">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Tear-proof
                </li>
              ) : null}
              {product.selfSeal ? (
                <li className="inline-flex items-center gap-1 rounded-control border border-line bg-card px-2 py-1">
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" /> Self-seal strip
                </li>
              ) : null}
            </ul>
          </div>

          <div className="p-6 sm:p-8">
            <p className="text-[11px] font-semibold tracking-wide text-muted uppercase">
              {categoryName}
            </p>
            <h2 id="product-quick-view-title" className="mt-1 text-2xl font-bold text-ink">
              {product.name}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/70">{product.description}</p>

            <fieldset className="mt-5">
              <legend className="text-xs font-semibold text-ink/70">Size</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {product.sizes.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setSizeId(entry.id)}
                    aria-pressed={entry.id === size.id}
                    className={`rounded-control border px-3 py-2 text-left text-sm transition-colors ${
                      entry.id === size.id
                        ? 'border-accent bg-accent-soft text-accent-strong'
                        : 'border-line text-ink/80 hover:border-muted/40'
                    }`}
                  >
                    <span className="font-semibold tabular-nums">{sizeLabel(entry)}</span>
                    {entry.popular ? (
                      <span className="ml-1 text-[10px] font-semibold text-accent">Popular</span>
                    ) : null}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-4 rounded-control border border-line bg-card p-2">
              <Blueprint widthCm={size.widthCm} heightCm={size.heightCm} flapCm={size.flapCm} />
            </div>

            <fieldset className="mt-4">
              <legend className="text-xs font-semibold text-ink/70">Pack size</legend>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {packTiers.map((entry) => (
                  <button
                    key={entry.pcs}
                    type="button"
                    onClick={() => setTierPcs(entry.pcs)}
                    aria-pressed={entry.pcs === tier.pcs}
                    className={`rounded-control border px-2 py-2 text-sm font-semibold tabular-nums transition-colors ${
                      entry.pcs === tier.pcs
                        ? 'border-ink bg-ink text-white'
                        : 'border-line text-ink/80 hover:border-muted/40'
                    }`}
                  >
                    {entry.pcs} pcs
                    {entry.discountPercent > 0 ? (
                      <span
                        className={`block text-[10px] font-medium ${
                          entry.pcs === tier.pcs ? 'text-accent-soft' : 'text-accent'
                        }`}
                      >
                        −{entry.discountPercent}%
                      </span>
                    ) : (
                      <span className="block text-[10px] font-medium text-transparent">base</span>
                    )}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-5 rounded-control bg-surface p-4">
              <div className="flex items-baseline justify-between">
                <p className="text-sm text-ink/70">Unit price</p>
                <p className="text-sm font-semibold text-ink tabular-nums">
                  {formatMoney(unitPrice)} / pc
                </p>
              </div>
              <div className="mt-2 flex items-baseline justify-between border-t border-line pt-2">
                <p className="text-sm font-semibold text-ink">Pack of {tier.pcs}</p>
                <p className="text-lg font-bold text-ink tabular-nums">
                  {formatMoney(unitPrice * tier.pcs)}
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs leading-5 text-muted">
              Ordering opens with checkout. This preview shows the size, colour and pack pricing.
            </p>

            <Link
              to={`/products?category=${product.categorySlug}`}
              className={`${buttonQuiet} mt-3 w-full`}
            >
              Browse {categoryName}
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
