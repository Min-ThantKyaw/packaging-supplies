import { AccountPanel } from '../components/AccountPanel'

export default function AccountAddressesPage() {
  return (
    <AccountPanel
      eyebrow="Addresses"
      title="Saved addresses"
      description="Delivery addresses saved to your account will appear here. Until they do, checkout asks for a delivery address on each order."
    >
      <p className="text-sm leading-6 text-muted">
        Only one address will be marked as the default, so repeat orders stay quick.
      </p>
    </AccountPanel>
  )
}
