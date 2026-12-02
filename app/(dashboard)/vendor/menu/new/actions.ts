"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { ApiError, apiFetch, toErrorActionState } from "@/lib/api-client"
import type { ActionState } from "@/lib/action-state"
import { guardRole } from "@/lib/auth-guard"
import type { MenuItem } from "@/lib/menu"

function readField(formData: FormData, key: string): string {
  const value = formData.get(key)
  return typeof value === "string" ? value.trim() : ""
}

/**
 * Server action for the vendor "add menu item" form.
 *
 * The Express API validates the payload, enforces the Free-plan limit and
 * decides the `pending` status — this action only forwards the data.
 */
export async function createMenuItem(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const guard = await guardRole("vendor")
  if (!guard.ok) {
    return { status: "error", message: guard.message }
  }

  const image = formData.get("image")
  const file = image instanceof File && image.size > 0 ? image : null

  if (!file) {
    return {
      status: "error",
      message: "Please choose an item image.",
      fieldErrors: { image: "Please choose an item image." },
    }
  }

  let imageBase64: string

  try {
    imageBase64 = Buffer.from(await file.arrayBuffer()).toString("base64")
  } catch {
    return {
      status: "error",
      message: "The image could not be read. Please try a different file.",
    }
  }

  let created: { item?: MenuItem; message?: string }

  try {
    created = await apiFetch<{ item?: MenuItem; message?: string }>(
      "/api/vendor/menu",
      {
        method: "POST",
        body: {
          name: readField(formData, "name"),
          category: readField(formData, "category"),
          description: readField(formData, "description"),
          price: readField(formData, "price"),
          location: readField(formData, "location"),
          imageBase64,
          fileName: file.name,
          isVegetarian: formData.get("isVegetarian") === "on",
          isSpicy: formData.get("isSpicy") === "on",
        },
      }
    )
  } catch (error) {
    if (error instanceof ApiError) return toErrorActionState(error)

    console.error("Failed to save menu item:", error)
    return {
      status: "error",
      message: "The menu item could not be saved. Please try again.",
    }
  }

  revalidatePath("/vendor/menu")
  revalidatePath("/vendor/dashboard")
  revalidatePath("/admin/menu")
  revalidatePath("/menu")
  redirect(`/vendor/menu?created=${encodeURIComponent(created.item?.name ?? "item")}`)
}
