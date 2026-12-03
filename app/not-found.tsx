import Link from "next/link"
import { Home, Pizza, UtensilsCrossed } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

/**
 * Root 404. Every unmatched route and every `notFound()` lands here, so a
 * mistyped or expired link never leaves the user on a dead page.
 */
export default function NotFound() {
  return (
    <main className="flex min-h-[60vh] items-center justify-center px-4 py-16">
      <div className="flex max-w-md flex-col items-center text-center">
        <span className="flex size-16 items-center justify-center rounded-3xl bg-orange-500/10 text-orange-600 dark:text-orange-400">
          <Pizza className="size-8" aria-hidden="true" />
        </span>

        <p className="mt-6 text-xs font-semibold tracking-[0.22em] text-orange-600 uppercase dark:text-orange-400">
          404
        </p>

        <h1 className="mt-3 text-3xl font-black tracking-tight text-balance">
          This page is off the menu
        </h1>

        <p className="mt-3 text-base leading-7 text-muted-foreground">
          The link may be old, or the item may have been removed. Let&apos;s
          get you back to something delicious.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className={buttonVariants()}>
            <Home aria-hidden="true" />
            Home
          </Link>
          <Link
            href="/menu"
            className={buttonVariants({ variant: "outline" })}
          >
            <UtensilsCrossed aria-hidden="true" />
            Browse the menu
          </Link>
        </div>
      </div>
    </main>
  )
}
