import Link from "next/link"
import { AlertTriangle, Pizza, UtensilsCrossed } from "lucide-react"

import { RetryButton } from "@/components/shared/retry-button"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function MenuErrorState({ className }: { className?: string }) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center rounded-3xl border border-dashed border-red-300/70 bg-red-50/50 px-6 py-14 text-center dark:border-red-500/25 dark:bg-red-500/5",
        className
      )}
    >
      <span className="flex size-12 items-center justify-center rounded-2xl bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-400">
        <AlertTriangle className="size-6" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-lg font-semibold">
        We couldn&apos;t load the menu
      </h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        Our kitchen connection dropped for a moment. Refresh to try again — the
        pizzas are still warm.
      </p>
      <div className="mt-6">
        <RetryButton />
      </div>
    </div>
  )
}

export function MenuEmptyState({
  title = "The ovens are still warming up",
  description = "There are no approved items in this category yet. Check back soon or explore the rest of the menu.",
  action,
  className,
}: {
  title?: string
  description?: string
  action?: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-3xl border border-dashed border-border bg-muted/30 px-6 py-14 text-center",
        className
      )}
    >
      <span className="flex size-12 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-600 dark:text-orange-400">
        <Pizza className="size-6" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        {description}
      </p>
      {action ?? (
        <Link
          href="/menu"
          className={cn(buttonVariants(), "mt-6 h-10 rounded-full px-5")}
        >
          <UtensilsCrossed aria-hidden="true" />
          Browse the full menu
        </Link>
      )}
    </div>
  )
}
