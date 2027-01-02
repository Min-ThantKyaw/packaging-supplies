import type { ReactNode } from 'react'

type PageHeaderProps = {
  title: string
  subtitle?: string
  action?: ReactNode
}

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <header className="mb-5 flex flex-col gap-3 sm:mb-6 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
      <div className="min-w-0">
        <h1 className="text-[28px] leading-[1.08] font-bold tracking-tight text-ink [font-stretch:84%] sm:text-[32px]">
          {title}
        </h1>
        {subtitle ? <p className="mt-1 text-[13px] text-muted">{subtitle}</p> : null}
      </div>
      {action ? <div className="flex flex-wrap gap-2 lg:flex-none">{action}</div> : null}
    </header>
  )
}
