import { NextResponse } from "next/server"

import { getApiToken } from "@/lib/api-client"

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
