import { apiFetch, apiFetchOrNull, buildQuery } from "@/lib/api-client"
import { formatMinorUnits } from "@/lib/money"

// Re-exported so server code has one import for payment helpers.
export { formatMinorUnits }

/**
 * Stripe Checkout reads. All of these run on the server: `apiFetch` is
 * server-only, so these helpers are imported by server components and server
 * actions only.
 *
 * Nothing here grants a plan. The API upgrades a vendor only from the signed
 * Stripe webhook, which is why the success page just reports what it is told.
 */

export type PlanUsage = {
  plan: "free" | "premium"
  expiresAt: string | null
  activeItems: number
  /** `null` means unlimited. */
  activeLimit: number | null
  freeLimit: number
  /** Minor units — 4900 means $49.00. */
  amount: number
  currency: string
  premiumDays: number
  /** False while STRIPE_SECRET_KEY is missing or still a placeholder. */
  configured: boolean
}

export type TransactionStatus = "pending" | "succeeded" | "expired"

export type Transaction = {
  id: string
  vendorId: string
  vendorName: string
  vendorEmail: string
  plan: string
  /** Minor units. */
  amount: number
  currency: string
  stripeSessionId: string
  stripeSubscriptionId: string
  status: TransactionStatus
  createdAt: string | null
}

export type CheckoutSessionResult = {
  sessionId: string
  paymentStatus: string
  status: string
  amount: number | null
  currency: string
  plan: string
  record: Transaction | null
}

export type AdminTransactionList = {
  transactions: Transaction[]
  total: number
  page: number
  pageCount: number
  stats: { total: number; succeeded: number; revenue: number }
}

export function getPlanUsage(): Promise<PlanUsage> {
  return apiFetch<PlanUsage>("/api/subscription")
}

/** Starts a Stripe Checkout session and returns the hosted URL to redirect to. */
export async function createCheckoutSession(): Promise<{
  url: string
  sessionId: string
}> {
  return apiFetch<{ url: string; sessionId: string }>(
    "/api/subscription/checkout",
    { method: "POST" }
  )
}

/** Read-only status for the success page. Never upgrades anything. */
export function getCheckoutStatus(
  sessionId: string
): Promise<CheckoutSessionResult> {
  return apiFetch<CheckoutSessionResult>(
    `/api/subscription/checkout/${encodeURIComponent(sessionId)}`
  )
}

export function getCheckoutStatusOrNull(
  sessionId: string
): Promise<CheckoutSessionResult | null> {
  return apiFetchOrNull<CheckoutSessionResult>(
    `/api/subscription/checkout/${encodeURIComponent(sessionId)}`
  )
}

export function getVendorTransactions(): Promise<{
  transactions: Transaction[]
}> {
  return apiFetch<{ transactions: Transaction[] }>(
    "/api/subscription/transactions"
  )
}

export type AdminTransactionQuery = {
  page?: number
  pageSize?: number
  status?: string
}

export function listAdminTransactions({
  page,
  pageSize,
  status,
}: AdminTransactionQuery = {}): Promise<AdminTransactionList> {
  return apiFetch<AdminTransactionList>(
    `/api/admin/transactions${buildQuery({ page, pageSize, status })}`
  )
}
