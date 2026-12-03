"use server"

import { ActionResult } from "@/lib/action-state"
import { ApiError, toActionResult } from "@/lib/api-client"
import { guardRole } from "@/lib/auth-guard"
import { createCheckoutSession } from "@/lib/payment-queries"

type CheckoutActionResult = ActionResult & {
  /** Hosted Stripe Checkout URL; only present when `ok` is true. */
  url?: string
}

/**
 * Starts a Stripe Checkout session for the signed-in vendor.
 *
 * The session is created server-side with the caller's own id, so the plan
 * can only ever be attached to the vendor who paid. Nothing about the plan
 * changes here — only the Stripe webhook does that.
 */
export async function startCheckoutAction(): Promise<CheckoutActionResult> {
  const guard = await guardRole("vendor")
  if (!guard.ok) {
    return { ok: false, message: guard.message }
  }

  try {
    const session = await createCheckoutSession()

    if (!session.url) {
      return {
        ok: false,
        message: "Stripe did not return a payment link. Please try again.",
      }
    }

    return {
      ok: true,
      message: "Redirecting to secure checkout…",
      url: session.url,
    }
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, message: error.message }
    }

    console.error("Failed to start checkout:", error)
    return toActionResult(error)
  }
}
