"use client"

import { useEffect } from "react"
import Link from "next/link"
import { AlertTriangle, Home, RefreshCw } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"

/**
 * Root error boundary. Renders for any unhandled throw in a page, so a
 * failed data fetch or a dropped backend connection shows a retry instead
 * of a white screen after a reload.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("Unhandled application error:", error)
  }, [error])

  return (
    <main className="flex min-h-[60vh] items-center justify-center px-4 py-16">
      <div className="flex max-w-md flex-col items-center text-center">
        <span className="flex size-16 items-center justify-center rounded-3xl bg-red-500/10 text-red-600 dark:text-red-400">
          <AlertTriangle className="size-8" aria-hidden="true" />
        </span>

        <h1 className="mt-6 text-3xl font-black tracking-tight text-balance">
          Something went wrong in the kitchen
        </h1>

        <p className="mt-3 text-base leading-7 text-muted-foreground">
          We couldn&apos;t finish loading this page. Nothing you typed was lost
          — try again in a moment.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button onClick={reset}>
            <RefreshCw aria-hidden="true" />
            Try again
          </Button>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            <Home aria-hidden="true" />
            Go home
          </Link>
        </div>
      </div>
    </main>
  )
}
