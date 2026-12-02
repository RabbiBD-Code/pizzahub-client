"use server"

import { revalidatePath } from "next/cache"

import type { ActionResult } from "@/lib/action-state"
import { guardRole } from "@/lib/auth-guard"
import { cancelCustomerOrder } from "@/lib/order-queries"

/** Customers may cancel only their own pending orders; checked again in Mongo. */
export async function cancelOrderAction(orderId: string): Promise<ActionResult> {
  const guard = await guardRole("customer")
  if (!guard.ok) {
    return { ok: false, message: guard.message }
  }

  if (!orderId) {
    return { ok: false, message: "Order not found." }
  }

  const result = await cancelCustomerOrder(orderId)

  if (result.ok) {
    revalidatePath("/customer/orders")
    revalidatePath("/customer/dashboard")
  }

  return result
}
