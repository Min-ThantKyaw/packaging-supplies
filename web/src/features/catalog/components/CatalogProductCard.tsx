import { Droplets, Eye, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { formatMoney } from '../../../lib/money'
import { buttonPrimary } from '../../../components/ui/button'
import { packTiers, sizeLabel, unitPriceFor, type Product } from '../data/products'
import { MailerPreview } from './MailerPreview'

type CatalogProductCardProps = {
  product: Product
  categoryName: string
  onView: (product: Product) => void
}

export function CatalogProductCard({ product, categoryName, onView }: CatalogProductCardProps) {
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
    <article className="flex flex-col overflow-hidden rounded-card border border-line bg-card transition-shadow hover:shadow-md">
      <div className="relative bg-surface px-6 py-5">
        {size.popular ? (
          <span className="absolute top-3 left-3 rounded-full border border-accent/30 bg-card px-2.5 py-1 text-[11px] font-semibold text-accent">
            Popular size
          </span>
        ) : null}

        <button
          type="button"
          onClick={() => onView(product)}
          aria-label={`View details for ${product.name}`}
          className="block w-full"
        >
          <MailerPreview color={color.hex} className="mx-auto max-w-[132px]" />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-semibold tracking-wide text-muted uppercase">
          {categoryName}
        </p>
        <h3 className="mt-0.5 text-[15px] font-semibold text-ink">
          <button type="button" onClick={() => onView(product)} className="text-left hover:text-accent">
            {product.name}
          </button>
        </h3>

        <div className="mt-2 flex items-center gap-1.5" role="group" aria-label="Colour">
          {product.colors.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => setColorId(entry.id)}
              aria-label={entry.name}
              aria-pressed={entry.id === color.id}
              title={entry.name}
              className={`h-6 w-6 rounded-full border transition-transform ${
                entry.id === color.id
                  ? 'scale-110 border-accent ring-2 ring-accent/25'
                  : 'border-line hover:scale-105'
              }`}
              style={{ backgroundColor: entry.hex }}
            />
          ))}
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Size">
          {product.sizes.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => setSizeId(entry.id)}
              aria-pressed={entry.id === size.id}
              className={`rounded-control border px-2 py-1 text-[12px] font-medium tabular-nums transition-colors ${
                entry.id === size.id
                  ? 'border-accent bg-accent-soft text-accent-strong'
                  : 'border-line text-ink/70 hover:border-muted/40'
              }`}
            >
              {sizeLabel(entry)}
            </button>
          ))}
        </div>

        <div className="mt-2 flex gap-1.5" role="group" aria-label="Pack size">
          {packTiers.map((entry) => (
            <button
              key={entry.pcs}
              type="button"
              onClick={() => setTierPcs(entry.pcs)}
              aria-pressed={entry.pcs === tier.pcs}
              className={`flex-1 rounded-control border px-2 py-1 text-[12px] font-semibold tabular-nums transition-colors ${
                entry.pcs === tier.pcs
                  ? 'border-ink bg-ink text-white'
                  : 'border-line text-ink/70 hover:border-muted/40'
              }`}
            >
              {entry.pcs}
              {entry.discountPercent > 0 ? (
                <span className={entry.pcs === tier.pcs ? 'ml-1 text-accent-soft' : 'ml-1 text-accent'}>
                  −{entry.discountPercent}%
                </span>
              ) : null}
            </button>
          ))}
        </div>

        <div className="mt-3 flex items-center gap-2 text-[11px] text-muted">
          {product.thicknessMicron > 0 ? (
            <span className="rounded bg-surface px-1.5 py-0.5 font-medium">
              {product.thicknessMicron} micron
            </span>
          ) : null}
          {product.waterproof ? (
            <span title="Waterproof" aria-label="Waterproof">
              <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          ) : null}
          {product.tearProof ? (
            <span title="Tear-proof" aria-label="Tear-proof">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          ) : null}
        </div>

        <div className="mt-4 border-t border-line pt-3">
          <p className="text-lg font-bold text-ink tabular-nums">
            {formatMoney(unitPrice)}
            <span className="text-xs font-normal text-muted"> / pc</span>
          </p>
          <p className="text-[12px] text-muted tabular-nums">
            {formatMoney(unitPrice * tier.pcs)} / pack of {tier.pcs}
          </p>
        </div>

        <button type="button" onClick={() => onView(product)} className={`${buttonPrimary} mt-3 w-full`}>
          <Eye className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          View details
        </button>
      </div>
    </article>
  )
}
