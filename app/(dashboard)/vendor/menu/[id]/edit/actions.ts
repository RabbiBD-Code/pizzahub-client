"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import type { ActionState, ActionResult } from "@/lib/action-state"
import { ApiError, apiFetch, toErrorActionState } from "@/lib/api-client"
import { guardRole } from "@/lib/auth-guard"
import type { MenuItem } from "@/lib/menu"

function readField(formData: FormData, key: string): string {
  const value = formData.get(key)
  return typeof value === "string" ? value.trim() : ""
}

function revalidateMenuSurfaces() {
  revalidatePath("/vendor/menu")
  revalidatePath("/vendor/dashboard")
  revalidatePath("/admin/menu")
  revalidatePath("/admin/dashboard")
  revalidatePath("/menu")
  revalidatePath("/")
}

/**
 * Updates one vendor-owned menu item. The API verifies ownership, validates
 * every field and re-checks the plan limit before an item is switched back on.
 */
export async function updateMenuItem(
  itemId: string,
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const guard = await guardRole("vendor")
  if (!guard.ok) {
    return { status: "error", message: guard.message }
  }

  if (!itemId) {
    return { status: "error", message: "Menu item not found." }
  }

  const image = formData.get("image")
  const file = image instanceof File && image.size > 0 ? image : null

  const body: Record<string, unknown> = {
    name: readField(formData, "name"),
    category: readField(formData, "category"),
    description: readField(formData, "description"),
    price: readField(formData, "price"),
    location: readField(formData, "location"),
    isActive: readField(formData, "isActive") !== "false",
  }

  if (file) {
    try {
      body.imageBase64 = Buffer.from(await file.arrayBuffer()).toString(
        "base64"
      )
      body.fileName = file.name
    } catch {
      return {
        status: "error",
        message: "The image could not be read. Please try a different file.",
        fieldErrors: { image: "This file could not be read." },
      }
    }
  }

  try {
    await apiFetch<{ item?: MenuItem }>(
      `/api/vendor/menu/${encodeURIComponent(itemId)}`,
      { method: "PATCH", body }
    )
  } catch (error) {
    if (error instanceof ApiError) return toErrorActionState(error)

    console.error("Failed to update menu item:", error)
    return {
      status: "error",
      message: "The menu item could not be saved. Please try again.",
    }
  }

  revalidateMenuSurfaces()
  redirect(
    `/vendor/menu?updated=${encodeURIComponent(readField(formData, "name"))}`
  )
}

/** Deletes one vendor-owned menu item. Confirmed by the UI, re-checked by the API. */
export async function deleteMenuItem(itemId: string): Promise<ActionResult> {
  const guard = await guardRole("vendor")
  if (!guard.ok) {
    return { ok: false, message: guard.message }
  }

  if (!itemId) {
    return { ok: false, message: "Menu item not found." }
  }

  try {
    const payload = await apiFetch<{ message?: string }>(
      `/api/vendor/menu/${encodeURIComponent(itemId)}`,
      { method: "DELETE" }
    )

    revalidateMenuSurfaces()

    return { ok: true, message: payload.message ?? "Menu item deleted." }
  } catch (error) {
    if (error instanceof ApiError) return { ok: false, message: error.message }

    console.error("Failed to delete menu item:", error)
    return { ok: false, message: "The item could not be deleted." }
  }
}
