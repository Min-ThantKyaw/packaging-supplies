import { Link } from 'react-router'
import { AccountPanel } from '../components/AccountPanel'

export default function AccountOrdersPage() {
  return (
    <AccountPanel
      eyebrow="Orders"
      title="Order history"
      description="Past orders, their status and a repeat-order link will appear here once ordering opens. Nothing has been ordered on this account yet."
    >
      <p className="text-sm leading-6 text-muted">
        Looking for packs and mailers?{' '}
        <Link to="/products" className="font-semibold text-accent-strong hover:text-accent">
          Browse the catalogue
        </Link>
        .
      </p>
    </AccountPanel>
  )
}
