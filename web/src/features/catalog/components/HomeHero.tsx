import { buttonPrimary } from '../../../components/ui/button'
import { MailerPreview } from './MailerPreview'

type HomeHeroProps = {
  onBrowse: () => void
  onBulk: () => void
}

const specs = [
  { label: 'film thickness', value: '60 micron' },
  { label: 'minimum pack', value: '50 pcs' },
  { label: 'stocked in', value: 'Yangon' },
]

/**
 * Editorial split: type-led copy on the left, a tinted stage on the right with
 * the mailers breaking its top edge. The stage has no border, so it reads as a
 * surface the product stands on rather than another card. Accent is spent on the
 * primary action; the second action is a text link.
 */
export function HomeHero({ onBrowse, onBulk }: HomeHeroProps) {
  return (
    <section className="grid gap-12 pb-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-16">
      <div>
        <h1 className="text-[2.5rem] leading-[0.95] font-extrabold tracking-[-0.01em] text-balance uppercase text-ink [font-stretch:64%] sm:text-6xl sm:[font-stretch:68%] lg:text-[4rem]">
          Packaging that ships as hard as you do.
        </h1>

        <p className="mt-5 max-w-md text-base leading-relaxed text-ink/70">
          Waterproof mailers, bags by the pack, and bulk pricing from 100 pieces. Stocked in
          Yangon and confirmed by phone before it leaves.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
          <button type="button" onClick={onBrowse} className={buttonPrimary}>
            Browse products
          </button>
          <button
            type="button"
            onClick={onBulk}
            className="text-sm font-semibold text-ink underline decoration-ink/30 decoration-2 underline-offset-4 hover:text-accent-strong hover:decoration-accent-strong"
          >
            Compare bulk pricing
          </button>
        </div>

        <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-line pt-5 sm:gap-6">
          {specs.map((spec, index) => (
            <div
              key={spec.value}
              className={index === 0 ? '' : 'border-l border-line pl-4 sm:pl-6'}
            >
              <dt className="text-xs text-muted">{spec.label}</dt>
              <dd className="mt-1 text-base font-bold uppercase text-ink [font-stretch:82%]">
                {spec.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="relative pt-6 pb-8 sm:pt-8 sm:pb-10">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-16 bottom-0 rounded-card bg-accent-soft"
        />

        <div className="relative mx-auto flex max-w-lg items-end justify-center px-2">
          <div className="w-[30%] -mb-1 -rotate-6">
            <MailerPreview color="#F9A8D4" />
          </div>
          <div className="z-10 -mx-3 w-[36%]">
            <MailerPreview color="#F1F5F9" />
          </div>
          <div className="w-[32%] -mb-1 rotate-3">
            <MailerPreview color="#111827" />
          </div>
        </div>

        <p className="relative mt-6 text-center text-xs text-muted">
          Self-seal strip on every mailer.
        </p>
      </div>
    </section>
  )
}
