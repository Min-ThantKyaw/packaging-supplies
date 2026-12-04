import { Search } from 'lucide-react'

type CategorySearchProps = {
  value: string
  onChange: (value: string) => void
  label: string
  autoFocus?: boolean
}

export function CategorySearch({ value, onChange, label, autoFocus = false }: CategorySearchProps) {
  return (
    <label className="relative block">
      <span className="sr-only">{label}</span>
      <Search
        aria-hidden="true"
        strokeWidth={1.75}
        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink/40"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search categories"
        autoFocus={autoFocus}
        className="w-full rounded-label border border-silver/80 bg-sheet py-2.5 pr-3 pl-9 text-[14px] text-ink placeholder:text-ink/35"
      />
    </label>
  )
}
