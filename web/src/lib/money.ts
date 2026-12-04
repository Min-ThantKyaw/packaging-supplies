/**
 * Money arrives from the API as an integer number of kyats: 1 minor unit is
 * 1 MMK. Formatting happens here, at the edge; components never do currency
 * math and never parseFloat a price.
 */
const formatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

export function formatMoney(amount: number): string {
  if (!Number.isInteger(amount)) {
    throw new Error(`formatMoney expects an integer number of kyats, received ${amount}.`)
  }

  return `Ks ${formatter.format(amount)}`
}
