import type { Metadata } from "next"
import Link from "next/link"
import type { ReactNode } from "react"
import { ArrowLeft } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

/**
 * Shared chrome for the static marketing / legal pages: hero header, then
 * stacked content sections. No data fetching, so these render statically.
 */
export function InfoPage({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <main>
      <section className="border-b border-border/60 bg-muted/30 pt-12 pb-10">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to home
          </Link>

          <p className="mt-6 text-xs font-semibold tracking-[0.22em] text-orange-600 uppercase dark:text-orange-400">
            {eyebrow}
          </p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-balance sm:text-4xl">
            {title}
          </h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            {description}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="space-y-9">{children}</div>

        <div className="mt-12 flex flex-wrap gap-3 border-t border-border/60 pt-8">
          <Link href="/menu" className={buttonVariants()}>
            Browse the menu
          </Link>
          <Link
            href="/contact"
            className={buttonVariants({ variant: "outline" })}
          >
            Contact us
          </Link>
        </div>
      </section>
    </main>
  )
}

export function InfoSection({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section>
      <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      <div className="mt-3 space-y-3 text-sm leading-7 text-muted-foreground">
        {children}
      </div>
    </section>
  )
}

/** Page-level metadata helper so each route has its own title and description. */
export function infoMetadata(title: string, description: string): Metadata {
  return {
    title: `${title} | PizzaHub`,
    description,
  }
}
