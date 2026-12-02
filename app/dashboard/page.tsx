import { redirect } from "next/navigation"

import { requireDashboardUser } from "@/lib/auth-guard"
import { dashboardHref } from "@/lib/roles"

/**
 * `/dashboard` is a role-agnostic entry point. The role itself is re-read from
 * MongoDB by `requireDashboardUser` before choosing the destination.
 */
export default async function DashboardRedirectPage() {
  const user = await requireDashboardUser()
  redirect(dashboardHref(user.role))
}
