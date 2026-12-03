/**
 * Money formatting. Client-safe on purpose: no server imports, so both the
 * browser bundle and server components can use it.
 */

const fallbackFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

/**
 * Turns Stripe's minor units into money a human reads.
 * 4900 with "usd" becomes "$49.00"; an unknown code falls back to the raw
 * number with the currency letter appended.
 */
export function formatMinorUnits(amount: number, currency = "usd"): string {
  const value = Number.isFinite(amount) ? amount / 100 : 0

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(value)
  } catch {
    return `${fallbackFormatter.format(value).replace("$", "")} ${currency.toUpperCase()}`
  }
}
