import Stripe from "stripe"

/**
 * Server-only Stripe client for the Next.js routes.
 *
 * Only route handlers may import this. Pulling `stripe` into a client
 * component would bundle the SDK into the browser, and the key itself lives
 * in `.env`, which Next.js reads for server code but never ships to the page.
 *
 * Returns `null` while the key is missing or still a placeholder, so a route
 * can answer 503 instead of crashing the moment the module is imported.
 */
let cached: Stripe | null = null

export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim()

  if (!key || key.includes("REPLACE_ME")) return null

  if (!cached) cached = new Stripe(key)
  return cached
}

/** 30 days of Premium, priced in the smallest currency unit (cents). */
export const PREMIUM_DAYS = 30

export function premiumAmount(): number {
  return Number.parseInt(process.env.STRIPE_AMOUNT ?? "4900", 10) || 4900
}

export function premiumCurrency(): string {
  return (process.env.STRIPE_CURRENCY || "usd").toLowerCase()
}
