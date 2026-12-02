import type { SubscriptionPlan } from "@/lib/types/type"

export const FREE_ACTIVE_ITEM_LIMIT = 3

export const PLAN_LIMITS: Record<SubscriptionPlan, number> = {
  free: FREE_ACTIVE_ITEM_LIMIT,
  premium: Number.POSITIVE_INFINITY,
}

export type PlanDefinition = {
  id: SubscriptionPlan
  name: string
  price: string
  tagline: string
  features: string[]
  highlight?: boolean
}

export const SUBSCRIPTION_PLANS: PlanDefinition[] = [
  {
    id: "free",
    name: "Free",
    price: "৳0",
    tagline: "Everything you need to get your kitchen online.",
    features: [
      "Up to 3 active menu items",
      "Basic vendor dashboard",
      "Order management",
      "Customer order notifications",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    price: "Contact us",
    tagline: "For busy kitchens that want to grow faster.",
    features: [
      "Unlimited active menu items",
      "Premium vendor badge",
      "Featured menu placement",
      "Everything in Free",
    ],
    highlight: true,
  },
]

export function getPlanDefinition(plan: SubscriptionPlan): PlanDefinition {
  return SUBSCRIPTION_PLANS.find((entry) => entry.id === plan) ?? SUBSCRIPTION_PLANS[0]
}

export function activeItemLimit(plan: SubscriptionPlan): number {
  return PLAN_LIMITS[plan]
}

export function formatActiveItemLimit(plan: SubscriptionPlan): string {
  const limit = activeItemLimit(plan)
  return Number.isFinite(limit) ? `${limit}` : "Unlimited"
}
