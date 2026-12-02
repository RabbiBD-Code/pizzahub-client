import { NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { toNextJsHandler } from "better-auth/next-js"

/**
 * Fields a user must never be able to change about themselves through
 * Better Auth's `update-user` endpoint. `role` is declared with
 * `input: true` so signup can pick customer/vendor — without this guard the
 * same input would let anyone escalate themselves to admin.
 */
const PROTECTED_USER_FIELDS = [
  "role",
  "isBlocked",
  "subscriptionPlan",
  "subscriptionExpiresAt",
  "emailVerified",
  "password",
]

const { POST: betterAuthPost, GET } = toNextJsHandler(auth)

export async function POST(request: Request) {
  const url = new URL(request.url)

  // Only the self-service update endpoint needs guarding; sign-in, sign-up and
  // session reads are left exactly as Better Auth defines them.
  if (url.pathname.replace(/\/+$/, "").endsWith("/update-user")) {
    let body: unknown = null

    try {
      body = await request.clone().json()
    } catch {
      body = null
    }

    if (body && typeof body === "object") {
      const sent = Object.keys(body as Record<string, unknown>)
      const blocked = sent.filter((key) => PROTECTED_USER_FIELDS.includes(key))

      if (blocked.length > 0) {
        return NextResponse.json(
          {
            error: "You are not allowed to change this field.",
            fields: blocked,
          },
          { status: 403 }
        )
      }
    }
  }

  return betterAuthPost(request)
}

export { GET }
