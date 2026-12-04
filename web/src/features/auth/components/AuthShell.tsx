import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { PerforatedDivider } from '../../../components/ui/PerforatedDivider'

type AuthShellProps = {
  mode: 'login' | 'register'
  title: string
  subtitle: string
  redirect: string
  children: ReactNode
}

const switchCopy = {
  login: {
    question: 'New to the shop?',
    body: 'Create an account to keep delivery details and repeat an order in a few taps.',
    action: 'Create an account',
  },
  register: {
    question: 'Already have an account?',
    body: 'Sign in to see past orders and the addresses you have saved.',
    action: 'Sign in',
  },
}

/**
 * The die-cut sign-in slip: the form and the alternate entry path sit on
 * either side of a tear line, with the shop's order notes on the stub.
 */
export function AuthShell({ mode, title, subtitle, redirect, children }: AuthShellProps) {
  const copy = switchCopy[mode]
  const switchTo = `${mode === 'login' ? '/register' : '/login'}?redirect=${encodeURIComponent(redirect)}`

  return (
    <div className="mx-auto max-w-5xl">
      <div className="overflow-hidden rounded-diecut border border-silver/70 bg-sheet lg:flex">
        <section className="flex-1 p-6 sm:p-10">
          <div className="w-full max-w-sm">
            <h1 className="text-[32px] leading-[1.08] font-semibold tracking-tight [font-stretch:82%] sm:text-[40px]">
              {title}
            </h1>
            <p className="mt-3 text-[15px] leading-6 text-ink/60">{subtitle}</p>

            <div className="mt-8">{children}</div>
          </div>
        </section>

        <PerforatedDivider orientation="vertical" className="hidden self-stretch lg:block" />
        <PerforatedDivider className="lg:hidden" />

        <aside className="bg-ink p-6 text-sheet sm:p-8 lg:w-80">
          <div className="flex h-full flex-col justify-between gap-10">
            <div>
              <h2 className="text-xl font-semibold tracking-tight [font-stretch:85%]">
                {copy.question}
              </h2>
              <p className="mt-2 text-sm leading-6 text-sheet/70">{copy.body}</p>
              <Link
                to={switchTo}
                className="mt-6 inline-flex rounded-diecut bg-sheet px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-film"
              >
                {copy.action}
              </Link>
            </div>

            <dl className="grid gap-2.5 border-t border-sheet/15 pt-6 text-sm">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-sheet/55">Prices</dt>
                <dd className="tabular-nums">In kyat</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-sheet/55">Delivery</dt>
                <dd>Across Yangon</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-sheet/55">Shop hours</dt>
                <dd className="tabular-nums">Mon–Sat, 9am–6pm</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  )
}
