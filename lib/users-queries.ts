import { apiFetch, apiFetchOrNull, buildQuery } from "@/lib/api-client"
import { normalizeSubscriptionPlan, normalizeUserRole } from "@/lib/roles"
import type {
  DashboardUser,
  SubscriptionPlan,
  UserRole,
} from "@/lib/types/type"

/**
 * User data access via the Express API.
 *
 * The API re-reads every user from MongoDB after verifying the JWT, so role,
 * block state and plan always come from the server — never from a client.
 */

export type AdminUser = {
  id: string
  name: string
  image: string
  email: string
  role: UserRole
  isBlocked: boolean
  plan: SubscriptionPlan
  emailVerified: boolean
  createdAt: string | null
}

type ProfilePayload = {
  user: {
    id: string
    name?: string
    email?: string
    image?: string
    role?: string
    isBlocked?: boolean
    businessName?: string
    phone?: string
    address?: string
    subscriptionPlan?: string
    subscriptionExpiresAt?: string | null
    emailVerified?: boolean
    createdAt?: string | null
  }
}

type AdminUserPayload = { user: AdminUser }

function toDashboardUser(user: ProfilePayload["user"]): DashboardUser {
  return {
    id: user.id,
    name: user.name ?? "",
    email: user.email ?? "",
    image: user.image ?? "",
    role: normalizeUserRole(user.role),
    isBlocked: user.isBlocked === true,
    plan: normalizeSubscriptionPlan(user.subscriptionPlan),
  }
}

export async function getAdminUserById(id: string): Promise<AdminUser | null> {
  const payload = await apiFetchOrNull<AdminUserPayload>(
    `/api/admin/users/${encodeURIComponent(id)}`
  )

  return payload?.user ?? null
}

/** Server-side source of truth for role, blocked state and plan. */
export async function getDashboardUserById(
  id: string
): Promise<DashboardUser | null> {
  if (!id) return null

  try {
    const payload = await apiFetch<ProfilePayload>("/api/profile")
    const user = toDashboardUser(payload.user)

    // The token always identifies the caller, so a mismatch means the id that
    // was passed in belongs to somebody else.
    return user.id === id ? user : null
  } catch {
    return null
  }
}

export function getVendorPlan(vendorId: string): Promise<SubscriptionPlan> {
  return apiFetch<{ plan: SubscriptionPlan }>(
    `/api/subscription${buildQuery({ vendorId })}`
  ).then((payload) => payload.plan)
}

export type UserListParams = {
  query?: string
  role?: UserRole
  page?: number
  pageSize?: number
}

export type UserListResult = {
  users: AdminUser[]
  total: number
  page: number
  pageSize: number
  pageCount: number
}

export async function listUsers({
  query,
  role,
  page,
  pageSize,
}: UserListParams = {}): Promise<UserListResult> {
  const payload = await apiFetch<{
    users: AdminUser[]
    total: number
    page: number
    pageSize: number
    pageCount: number
  }>(`/api/admin/users${buildQuery({ q: query, role, page, pageSize })}`)

  return {
    users: payload.users ?? [],
    total: payload.total ?? 0,
    page: payload.page ?? 1,
    pageSize: payload.pageSize ?? 10,
    pageCount: payload.pageCount ?? 1,
  }
}

export type UserStats = {
  total: number
  vendors: number
  customers: number
  admins: number
  blocked: number
}

export async function getUserStats(): Promise<UserStats> {
  const payload = await apiFetch<{ userStats: UserStats }>("/api/admin/stats")
  return payload.userStats
}

export async function setUserBlocked(
  userId: string,
  blocked: boolean
): Promise<boolean> {
  const payload = await apiFetch<{ ok?: boolean }>(
    `/api/admin/users/${encodeURIComponent(userId)}`,
    { method: "PATCH", body: { isBlocked: blocked } }
  )

  return Boolean(payload.ok)
}

/** Everything `GET /api/profile` returns about the signed-in user. */
export type ProfileDetails = {
  id: string
  name: string
  email: string
  image: string
  role: UserRole
  isBlocked: boolean
  businessName: string
  phone: string
  address: string
  plan: SubscriptionPlan
  emailVerified: boolean
  createdAt: string | null
}

/** Full profile for the settings page (role and plan come from the server). */
export async function getProfile(): Promise<ProfileDetails | null> {
  try {
    const payload = await apiFetch<ProfilePayload>("/api/profile")
    const user = payload.user

    return {
      id: user.id,
      name: user.name ?? "",
      email: user.email ?? "",
      image: user.image ?? "",
      role: normalizeUserRole(user.role),
      isBlocked: user.isBlocked === true,
      businessName: user.businessName ?? "",
      phone: user.phone ?? "",
      address: user.address ?? "",
      plan: normalizeSubscriptionPlan(user.subscriptionPlan),
      emailVerified: user.emailVerified === true,
      createdAt: user.createdAt ?? null,
    }
  } catch {
    return null
  }
}

export type ProfileUpdate = {
  name?: string
  image?: string
  imageBase64?: string
  businessName?: string
  phone?: string
  address?: string
}

export async function updateProfile(update: ProfileUpdate) {
  return apiFetch<ProfilePayload>("/api/profile", {
    method: "PATCH",
    body: update,
  })
}
