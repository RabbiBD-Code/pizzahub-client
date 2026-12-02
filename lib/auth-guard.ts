import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { dashboardHref } from "@/lib/roles"
import type { DashboardUser, UserRole } from "@/lib/types/type"
import { getDashboardUserById } from "@/lib/users-queries"

export type { DashboardUser } from "@/lib/types/type"

/**
 * Reads the Better Auth session on the server, then re-reads the user row so
 * role, blocked state and plan always come from the database.
 */
export async function getDashboardUser(): Promise<DashboardUser | null> {
  const session = await auth.api.getSession({ headers: await headers() })
  const sessionUser = session?.user

  if (!sessionUser?.id) return null

  return getDashboardUserById(sessionUser.id)
}

export async function requireDashboardUser(): Promise<DashboardUser> {
  const user = await getDashboardUser()
  if (!user) redirect("/signin")

  if (user.isBlocked) redirect("/blocked")

  return user
}

/** Redirects users to their own dashboard when they open a role-specific route. */
export async function requireRole(role: UserRole): Promise<DashboardUser> {
  const user = await requireDashboardUser()

  if (user.role !== role) redirect(dashboardHref(user.role))

  return user
}

export type GuardResult =
  | { ok: true; user: DashboardUser }
  | { ok: false; message: string }

/**
 * Non-redirecting guard for server actions and route handlers. Never call a
 * mutation without checking the returned `ok` flag.
 */
export async function guardRole(role: UserRole): Promise<GuardResult> {
  const user = await getDashboardUser()

  if (!user) {
    return { ok: false, message: "Your session expired. Please sign in again." }
  }

  if (user.isBlocked) {
    return {
      ok: false,
      message: "Your account is blocked. Contact PizzaHub support.",
    }
  }

  if (user.role !== role) {
    return {
      ok: false,
      message: "You do not have permission to perform this action.",
    }
  }

  return { ok: true, user }
}

/** Guards any signed-in, non-blocked user. */
export async function guardDashboardUser(): Promise<GuardResult> {
  const user = await getDashboardUser()

  if (!user) {
    return { ok: false, message: "Your session expired. Please sign in again." }
  }

  if (user.isBlocked) {
    return {
      ok: false,
      message: "Your account is blocked. Contact PizzaHub support.",
    }
  }

  return { ok: true, user }
}
