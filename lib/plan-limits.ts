import { apiFetch, buildQuery } from "@/lib/api-client"
import { activeItemLimit } from "@/lib/subscription"
import type { SubscriptionPlan } from "@/lib/types/type"

/**
 * Free-plan limits.
 *
 * The API counts live items and returns the signed-in vendor's plan; the limit
 * itself comes from the shared plan table so both apps agree on the number.
 */

type PlanUsagePayload = {
  plan: SubscriptionPlan
  expiresAt?: string | null
  activeItems: number
  /** `null` means unlimited (Premium). */
  activeLimit: number | null
}

type VendorPlanUsage = {
  plan: SubscriptionPlan
  activeItems: number
  activeLimit: number
  remaining: number
}

type ActivationCheck = {
  allowed: boolean
  plan: SubscriptionPlan
  activeItems: number
  activeLimit: number
}

async function fetchPlanUsage(vendorId: string): Promise<PlanUsagePayload> {
  return apiFetch<PlanUsagePayload>(
    `/api/subscription${buildQuery({ vendorId })}`
  )
}

/** "Active" means live in the public menu: approved and enabled. */
export async function countActiveVendorItems(vendorId: string): Promise<number> {
  const usage = await fetchPlanUsage(vendorId)
  return usage.activeItems
}

export async function getVendorPlanUsage(
  vendorId: string
): Promise<VendorPlanUsage> {
  const usage = await fetchPlanUsage(vendorId)
  const activeLimit = activeItemLimit(usage.plan)

  return {
    plan: usage.plan,
    activeItems: usage.activeItems,
    activeLimit,
    remaining: Number.isFinite(activeLimit)
      ? Math.max(0, activeLimit - usage.activeItems)
      : Number.POSITIVE_INFINITY,
  }
}

/** Server-side gate shared by vendor submissions and admin approvals. */
export async function checkCanActivateItem(
  vendorId: string
): Promise<ActivationCheck> {
  const usage = await fetchPlanUsage(vendorId)
  const activeLimit = activeItemLimit(usage.plan)

  return {
    allowed:
      !Number.isFinite(activeLimit) || usage.activeItems < activeLimit,
    plan: usage.plan,
    activeItems: usage.activeItems,
    activeLimit,
  }
}

export function planLimitMessage(plan: SubscriptionPlan, limit: number): string {
  if (!Number.isFinite(limit)) return "Your plan has no active item limit."
  return `Your ${plan} plan allows ${limit} active menu item${limit === 1 ? "" : "s"}. Upgrade to Premium to add more.`
}
