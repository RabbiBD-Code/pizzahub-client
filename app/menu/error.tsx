"use client"

import { useEffect } from "react"
import Link from "next/link"
import { AlertTriangle, ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function MenuError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("Menu route error:", error)
  }, [error])

  return (
    <main className="mx-auto flex min-h-[70svh] max-w-2xl flex-col items-center justify-center px-4 py-20 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-400">
        <AlertTriangle className="size-6" aria-hidden="true" />
      </span>
      <h1 className="mt-5 text-3xl font-bold tracking-tight">
        The menu didn&apos;t load
      </h1>
      <p className="mt-3 max-w-md text-base leading-7 text-muted-foreground">
        We hit a snag while reaching the kitchen. Give it another try, or head
        back home while we get the ovens back online.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button
          type="button"
          onClick={reset}
          className="h-11 rounded-full px-6"
        >
          Try again
        </Button>
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-border px-6 text-sm font-medium transition-colors hover:bg-muted"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back home
        </Link>
      </div>
    </main>
  )
}
