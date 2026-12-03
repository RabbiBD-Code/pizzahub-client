"use client"

import { useEffect, useRef } from "react"
import { useRouter } from "next/navigation"

/**
 * Re-runs the surrounding server component on an interval.
 *
 * Used on the payment success page: the plan is granted by a Stripe webhook,
 * so the page has to ask the server again rather than assume the payment
 * went through.
 */
export function AutoRefresh({
  intervalMs = 4000,
  maxAttempts = 15,
}: {
  intervalMs?: number
  maxAttempts?: number
}) {
  const router = useRouter()
  const attempts = useRef(0)

  useEffect(() => {
    if (attempts.current >= maxAttempts) return

    const timer = window.setInterval(() => {
      attempts.current += 1

      if (attempts.current > maxAttempts) {
        window.clearInterval(timer)
        return
      }

      router.refresh()
    }, intervalMs)

    return () => window.clearInterval(timer)
  }, [intervalMs, maxAttempts, router])

  return null
}
