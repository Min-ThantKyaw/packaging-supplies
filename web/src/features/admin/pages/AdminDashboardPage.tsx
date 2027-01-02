import { PageHeader } from '../../../components/ui/PageHeader'
import { useSession } from '../../auth/session'

export default function AdminDashboardPage() {
  const { user } = useSession()

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle={
          user ? `Signed in as ${user.name} (${user.email}).` : 'Phase 1 back office.'
        }
      />

      <section className="rounded-card border border-line bg-card p-4 sm:p-5">
        <h2 className="text-lg font-bold tracking-tight text-ink [font-stretch:90%]">
          Phase 1 back office
        </h2>
        <p className="mt-2 max-w-prose text-sm leading-6 text-muted">
          Your admin account is ready. Orders, products, inventory and customers will be added in
          the next features.
        </p>
      </section>
    </div>
  )
}
