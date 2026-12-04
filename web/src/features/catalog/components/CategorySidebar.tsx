import { CategoryList } from './CategoryList'

type CategorySidebarProps = {
  active: string
  onSelect: (slug: string) => void
}

export function CategorySidebar({ active, onSelect }: CategorySidebarProps) {
  return (
    <aside className="hidden lg:block">
      <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-card border border-line bg-card p-2.5">
        <CategoryList active={active} onSelect={onSelect} />
      </div>
    </aside>
  )
}
