import type { LucideIcon } from "lucide-react"

export type UserRole = "customer" | "vendor" | "admin"

export type SubscriptionPlan = "free" | "premium"

export type DashboardUser = {
  id: string
  name: string
  email: string
  image: string
  role: UserRole
  isBlocked: boolean
  plan: SubscriptionPlan
}

export type DashboardNavItem = {
  title: string
  href: string
  icon: LucideIcon
  badge?: string
}
