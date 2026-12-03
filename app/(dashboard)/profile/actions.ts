"use server"

import { revalidatePath } from "next/cache"

import type { ActionState } from "@/lib/action-state"
import { ApiError, toErrorActionState } from "@/lib/api-client"
import { guardDashboardUser } from "@/lib/auth-guard"
import { updateProfile } from "@/lib/users-queries"

function readField(formData: FormData, key: string): string {
  const value = formData.get(key)
  return typeof value === "string" ? value.trim() : ""
}

/**
 * Saves the editable half of a profile: name, contact details, optional
 * business name and an optional new avatar.
 *
 * Role, blocked state, plan and password are deliberately absent from this
 * form — the API never reads them from the body, so a tampered request can
 * not grant anything.
 */
export async function updateProfileAction(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const guard = await guardDashboardUser()
  if (!guard.ok) {
    return { status: "error", message: guard.message }
  }

  const name = readField(formData, "name")
  if (name.length < 2) {
    return {
      status: "error",
      message: "Please enter your name.",
      fieldErrors: { name: "Enter a name between 2 and 80 characters." },
    }
  }

  const body: Record<string, unknown> = {
    name,
    phone: readField(formData, "phone"),
    address: readField(formData, "address"),
  }

  // Only vendors have a restaurant name on their account.
  if (guard.user.role === "vendor") {
    body.businessName = readField(formData, "businessName")
  }

  const image = formData.get("image")
  const file = image instanceof File && image.size > 0 ? image : null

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
    await updateProfile(body)
  } catch (error) {
    if (error instanceof ApiError) return toErrorActionState(error)

    console.error("Failed to update profile:", error)
    return {
      status: "error",
      message: "Your profile could not be saved. Please try again.",
    }
  }

  revalidatePath("/profile")
  revalidatePath("/vendor/dashboard")
  revalidatePath("/customer/dashboard")

  return { status: "success", message: "Your profile was updated." }
}
