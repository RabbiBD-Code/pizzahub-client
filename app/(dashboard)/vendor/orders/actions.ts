"use server"

import { revalidatePath } from "next/cache"

import type { ActionResult } from "@/lib/action-state"
import { guardRole } from "@/lib/auth-guard"
import { updateVendorOrderStatus } from "@/lib/order-queries"

/**
 * Vendor accepts or rejects one of their pending orders. The API re-checks
 * the session, the ownership and that the order has not been handled yet
 * (409 if it has).
 */
export async function respondToOrderAction(
  orderId: string,
  action: "accept" | "reject"
): Promise<ActionResult> {
  const guard = await guardRole("vendor")
  if (!guard.ok) {
    return { ok: false, message: guard.message }
  }

  if (!orderId) {
    return { ok: false, message: "Order not found." }
  }

  if (action !== "accept" && action !== "reject") {
    return { ok: false, message: "Unknown order action." }
  }

  const result = await updateVendorOrderStatus(orderId, action)

  if (result.ok) {
    revalidatePath("/vendor/orders")
    revalidatePath("/vendor/dashboard")
  }

  return result
}
