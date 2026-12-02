"use server"

import { revalidatePath } from "next/cache"

import { apiFetch, toActionResult } from "@/lib/api-client"
import type { ActionResult } from "@/lib/action-state"
import { guardRole } from "@/lib/auth-guard"
import { getMenuItemById } from "@/lib/menu-queries"

function revalidateMenuSurfaces() {
  revalidatePath("/admin/menu")
  revalidatePath("/admin/dashboard")
  revalidatePath("/menu")
  revalidatePath("/")
  revalidatePath("/vendor/menu")
  revalidatePath("/vendor/dashboard")
}

/**
 * Admin review actions. The API re-checks the admin role, the item's existence
 * and the vendor's plan limit before anything changes.
 */
export async function reviewMenuItemAction(
  itemId: string,
  decision: "approved" | "rejected"
): Promise<ActionResult> {
  const guard = await guardRole("admin")
  if (!guard.ok) {
    return { ok: false, message: guard.message }
  }

  if (decision !== "approved" && decision !== "rejected") {
    return { ok: false, message: "Unknown review decision." }
  }

  if (!itemId) {
    return { ok: false, message: "Menu item not found." }
  }

  try {
    const result = await apiFetch<{ item?: { name: string }; message?: string }>(
      `/api/admin/menu/${encodeURIComponent(itemId)}`,
      { method: "PATCH", body: { status: decision } }
    )

    if (!result.item) {
      return { ok: false, message: "The menu item could not be updated." }
    }

    revalidateMenuSurfaces()

    return {
      ok: true,
      message:
        decision === "approved"
          ? `${result.item.name} is now live on the public menu.`
          : `${result.item.name} was rejected.`,
    }
  } catch (error) {
    return toActionResult(error)
  }
}

export async function setMenuItemActiveAction(
  itemId: string,
  active: boolean
): Promise<ActionResult> {
  const guard = await guardRole("admin")
  if (!guard.ok) {
    return { ok: false, message: guard.message }
  }

  if (!itemId) {
    return { ok: false, message: "Menu item not found." }
  }

  try {
    const result = await apiFetch<{ item?: { name: string } }>(
      `/api/admin/menu/${encodeURIComponent(itemId)}`,
      { method: "PATCH", body: { isActive: active } }
    )

    if (!result.item) {
      return { ok: false, message: "The menu item could not be updated." }
    }

    revalidateMenuSurfaces()

    return {
      ok: true,
      message: active
        ? `${result.item.name} is live again.`
        : `${result.item.name} was unpublished.`,
    }
  } catch (error) {
    return toActionResult(error)
  }
}

export async function deleteMenuItemAction(
  itemId: string
): Promise<ActionResult> {
  const guard = await guardRole("admin")
  if (!guard.ok) {
    return { ok: false, message: guard.message }
  }

  if (!itemId) {
    return { ok: false, message: "Menu item not found." }
  }

  try {
    const item = await getMenuItemById(itemId)
    if (!item) {
      return { ok: false, message: "Menu item not found." }
    }

    await apiFetch(`/api/admin/menu/${encodeURIComponent(itemId)}`, {
      method: "DELETE",
    })

    revalidateMenuSurfaces()

    return { ok: true, message: `${item.name} was deleted.` }
  } catch (error) {
    return toActionResult(error)
  }
}
