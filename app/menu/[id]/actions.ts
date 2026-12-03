"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import type { ActionState } from "@/lib/action-state"
import { ApiError, apiFetch, toErrorActionState } from "@/lib/api-client"
import { getDashboardUser } from "@/lib/auth-guard"

function readField(formData: FormData, key: string): string {
  const value = formData.get(key)
  return typeof value === "string" ? value.trim() : ""
}

/**
 * Places an order for the signed-in customer. The API validates the payload,
 * rejects orders for your own items and blocks duplicates.
 */
export async function placeOrderAction(
  itemId: string,
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await getDashboardUser()

  if (!user) {
    redirect(`/signin?next=${encodeURIComponent(`/menu/${itemId}`)}`)
  }

  if (user.isBlocked) {
    return {
      status: "error",
      message: "Your account is blocked. Contact PizzaHub support.",
    }
  }

  if (user.role !== "customer") {
    return {
      status: "error",
      message: "Only customer accounts can place orders.",
    }
  }

  if (!itemId) {
    return { status: "error", message: "Choose a menu item to order." }
  }

  try {
    await apiFetch("/api/orders", {
      method: "POST",
      body: {
        itemId,
        deliveryDate: readField(formData, "deliveryDate"),
        deliveryAddress: readField(formData, "deliveryAddress"),
        message: readField(formData, "message"),
      },
    })
  } catch (error) {
    if (error instanceof ApiError) return toErrorActionState(error)

    console.error("Failed to place order:", error)
    return {
      status: "error",
      message: "Your order could not be placed. Please try again.",
    }
  }

  revalidatePath("/customer/orders")
  revalidatePath("/customer/dashboard")
  redirect("/customer/orders?placed=1")
}

/** Submits (or replaces) the caller's review of one public menu item. */
export async function submitReviewAction(
  itemId: string,
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await getDashboardUser()

  if (!user) {
    redirect(`/signin?next=${encodeURIComponent(`/menu/${itemId}`)}`)
  }

  if (user.isBlocked) {
    return {
      status: "error",
      message: "Your account is blocked. Contact PizzaHub support.",
    }
  }

  if (user.role !== "customer") {
    return {
      status: "error",
      message: "Only customer accounts can leave reviews.",
    }
  }

  try {
    await apiFetch(`/api/menu/${encodeURIComponent(itemId)}/reviews`, {
      method: "POST",
      body: {
        rating: readField(formData, "rating"),
        comment: readField(formData, "comment"),
      },
    })
  } catch (error) {
    if (error instanceof ApiError) return toErrorActionState(error)

    console.error("Failed to submit review:", error)
    return {
      status: "error",
      message: "Your review could not be saved. Please try again.",
    }
  }

  revalidatePath(`/menu/${itemId}`)
  revalidatePath("/menu")

  return { status: "success", message: "Thanks for your review!" }
}
