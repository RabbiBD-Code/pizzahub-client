import { NextResponse } from "next/server"
import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import { getApiToken } from "@/lib/api-client"
import {
  getStripe,
  PREMIUM_DAYS,
  premiumAmount,
  premiumCurrency,
} from "@/lib/stripe"

/**
 * GET /api/session-token
 *
 * Hands the browser a short-lived JWT for the current Better Auth session.
 * Use it when a client component needs to call the Express API directly;
 * server components and server actions call `getApiToken()` instead.
 */
export async function GET() {
  try {
    const token = await getApiToken()

    if (!token) {
      return NextResponse.json(
        { error: "You must be signed in." },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { token },
      { headers: { "cache-control": "no-store" } }
    )
  } catch (error) {
    console.error("session-token failed:", error)
    return NextResponse.json(
      { error: "Could not create an API token." },
      { status: 500 }
    )
  }
}

/**
 * POST /api/session-token
 *
 * Starts a Stripe Checkout session for the 30-day Premium plan.
 *
 * This only creates the session — it never grants anything. The plan is
 * upgraded by the signature-verified `checkout.session.completed` webhook on
 * the Express API, so returning from the checkout page on its own changes
 * nothing. The session is tagged with the signed-in vendor so that webhook
 * knows exactly whose plan to extend.
 */
export async function POST() {
  const stripe = getStripe()

  if (!stripe) {
    return NextResponse.json(
      { error: "Payments are not configured yet (STRIPE_SECRET_KEY missing)." },
      { status: 503 }
    )
  }

  const headerList = await headers()
  const session = await auth.api.getSession({ headers: headerList })
  const user = session?.user

  if (!user?.id) {
    return NextResponse.json(
      { error: "You must be signed in." },
      { status: 401 }
    )
  }

  // Same rule as the API: only vendors subscribe.
  const role = (user as { role?: unknown }).role
  if (role !== "vendor") {
    return NextResponse.json(
      { error: "Only vendor accounts can upgrade to Premium." },
      { status: 403 }
    )
  }

  const origin =
    headerList.get("origin") ||
    headerList.get("referer")?.replace(/\/[^/]*$/, "") ||
    "http://localhost:3000"

  try {
    const checkout = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: premiumCurrency(),
            unit_amount: premiumAmount(),
            product_data: {
              name: "PizzaHub Premium",
              description: `${PREMIUM_DAYS} days of unlimited menu items, the Premium badge and featured placement.`,
            },
          },
        },
      ],
      client_reference_id: user.id,
      customer_email: user.email || undefined,
      metadata: { vendorId: user.id, plan: "premium" },
      success_url: `${origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/payment/cancel`,
    })

    return NextResponse.json({ url: checkout.url, sessionId: checkout.id })
  } catch (error) {
    console.error("Stripe checkout failed:", error)
    return NextResponse.json(
      { error: "We could not start the payment. Please try again." },
      { status: 500 }
    )
  }
}
