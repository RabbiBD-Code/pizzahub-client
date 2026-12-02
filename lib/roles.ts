import type { SubscriptionPlan, UserRole } from "@/lib/types/type"

export type { SubscriptionPlan, UserRole } from "@/lib/types/type"

const USER_ROLES: UserRole[] = ["customer", "vendor", "admin"]

export function isUserRole(value: unknown): value is UserRole {
  return USER_ROLES.includes(value as UserRole)
}

/** The role field is user-supplied, so only accept the values the app understands. */
export function normalizeUserRole(value: unknown): UserRole {
  return isUserRole(value) ? value : "customer"
}

const SUBSCRIPTION_PLANS: SubscriptionPlan[] = ["free", "premium"]

export function isSubscriptionPlan(value: unknown): value is SubscriptionPlan {
  return SUBSCRIPTION_PLANS.includes(value as SubscriptionPlan)
}

/** Plans are server-controlled, but old documents may be missing the field. */
export function normalizeSubscriptionPlan(value: unknown): SubscriptionPlan {
  return isSubscriptionPlan(value) ? value : "free"
}

export function dashboardHref(role: UserRole): string {
  if (role === "admin") return "/admin/dashboard"
  if (role === "vendor") return "/vendor/dashboard"
  return "/customer/dashboard"
}

export function roleLabel(role: UserRole): string {
  if (role === "admin") return "Administrator"
  if (role === "vendor") return "Vendor"
  return "Customer"
}
