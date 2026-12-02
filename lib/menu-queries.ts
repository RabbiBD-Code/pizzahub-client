import {
  apiFetch,
  apiFetchOrNull,
  buildQuery,
} from "@/lib/api-client"
import type { MenuCategorySlug, MenuItem, MenuItemStatus } from "@/lib/menu"

/**
 * Menu data access.
 *
 * Every function keeps its original signature, but the work now happens in the
 * Express API (`/api/menu`, `/api/vendor/menu`, `/api/admin/menu`). Nothing in
 * this file talks to MongoDB directly.
 */

type MenuItemsQuery = {
  category?: MenuCategorySlug
  limit?: number
  search?: string
  location?: string
  sort?: string
  page?: number
  pageSize?: number
}

type MenuListPayload = {
  items: MenuItem[]
  total: number
  page: number
  pageSize: number
  pageCount: number
}

/** Public: approved + active items. Featured first, then rating, then newest. */
export async function getMenuItems({
  category,
  limit,
  search,
  location,
  sort,
  page,
  pageSize,
}: MenuItemsQuery = {}): Promise<MenuItem[]> {
  const query = buildQuery({
    category,
    limit,
    pageSize: pageSize ?? limit,
    search,
    location,
    sort,
    page,
  })

  const payload = await apiFetch<MenuListPayload>(`/api/menu${query}`, {
    auth: false,
  })

  return payload.items ?? []
}

export function getFeaturedMenuItems(limit = 6): Promise<MenuItem[]> {
  return getMenuItems({ limit })
}

export type MenuCategoryCounts = Record<MenuCategorySlug, number>

export async function getMenuCategoryCounts(): Promise<MenuCategoryCounts> {
  const payload = await apiFetch<{ counts: MenuCategoryCounts }>(
    "/api/menu/categories",
    { auth: false }
  )

  return payload.counts
}

/** Public read of a single item; returns null when it cannot be found. */
export function getPublicMenuItemById(id: string): Promise<MenuItem | null> {
  return getItem(id, { auth: false })
}

async function getItem(
  id: string,
  options: { auth: boolean }
): Promise<MenuItem | null> {
  const payload = await apiFetchOrNull<{ item: MenuItem | null }>(
    `/api/menu/${encodeURIComponent(id)}`,
    options
  )

  return payload?.item ?? null
}

export function getMenuItemById(id: string): Promise<MenuItem | null> {
  return getItem(id, { auth: true })
}

/* -------------------------------------------------------------------------- */
/* Vendor                                                                      */
/* -------------------------------------------------------------------------- */

export async function getVendorMenuItems(vendorId: string): Promise<MenuItem[]> {
  const payload = await apiFetch<{ items: MenuItem[] }>(
    `/api/vendor/menu${buildQuery({ vendorId })}`
  )

  return payload.items ?? []
}

export async function getVendorRecentMenuItems(
  vendorId: string,
  limit = 5
): Promise<MenuItem[]> {
  const items = await getVendorMenuItems(vendorId)
  return items.slice(0, Math.min(limit, 20))
}

export type VendorMenuStats = {
  total: number
  active: number
  pending: number
  rejected: number
}

export async function getVendorMenuStats(
  vendorId: string
): Promise<VendorMenuStats> {
  return apiFetch<VendorMenuStats>(
    `/api/vendor/menu/stats${buildQuery({ vendorId })}`
  )
}

/* -------------------------------------------------------------------------- */
/* Admin                                                                       */
/* -------------------------------------------------------------------------- */

export type MenuItemListParams = {
  query?: string
  category?: MenuCategorySlug
  vendorId?: string
  status?: MenuItemStatus
  page?: number
  pageSize?: number
}

export type MenuItemListResult = {
  items: MenuItem[]
  total: number
  page: number
  pageSize: number
  pageCount: number
}

export async function listMenuItemsForAdmin({
  query,
  category,
  vendorId,
  status,
  page,
  pageSize,
}: MenuItemListParams = {}): Promise<MenuItemListResult> {
  const payload = await apiFetch<MenuListPayload>(
    `/api/admin/menu${buildQuery({
      q: query,
      category,
      vendorId,
      status,
      page,
      pageSize,
    })}`
  )

  return {
    items: payload.items ?? [],
    total: payload.total ?? 0,
    page: payload.page ?? 1,
    pageSize: payload.pageSize ?? 10,
    pageCount: payload.pageCount ?? 1,
  }
}

export async function getPendingMenuItemCount(): Promise<number> {
  const payload = await apiFetch<{ count: number }>(
    "/api/admin/menu/pending-count"
  )
  return payload.count
}

export type VendorOption = {
  id: string
  name: string
}

export async function getVendorOptions(): Promise<VendorOption[]> {
  const payload = await apiFetch<{ vendors: VendorOption[] }>(
    "/api/admin/menu/vendors"
  )
  return payload.vendors ?? []
}

/** Admin: approve / reject / move back to pending. */
export async function setMenuItemStatus(
  id: string,
  status: MenuItemStatus
): Promise<boolean> {
  const payload = await apiFetchOrNull<{ item?: MenuItem }>(
    `/api/admin/menu/${encodeURIComponent(id)}`,
    { method: "PATCH", body: { status } }
  )

  return Boolean(payload?.item)
}

/** Admin: publish / unpublish an approved item. */
export async function setMenuItemActive(
  id: string,
  active: boolean
): Promise<boolean> {
  const payload = await apiFetchOrNull<{ item?: MenuItem }>(
    `/api/admin/menu/${encodeURIComponent(id)}`,
    { method: "PATCH", body: { isActive: active } }
  )

  return Boolean(payload?.item)
}

export async function deleteMenuItemById(id: string): Promise<boolean> {
  const payload = await apiFetchOrNull<{ ok?: boolean }>(
    `/api/admin/menu/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  )

  return Boolean(payload?.ok)
}

export async function getMenuTotals(): Promise<{
  total: number
  active: number
  pending: number
}> {
  const payload = await apiFetch<{
    menuStats: { total: number; active: number; pending: number }
  }>("/api/admin/stats")

  return payload.menuStats
}
