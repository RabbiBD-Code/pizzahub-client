import Link from "next/link"
import { Suspense } from "react"
import { ArrowRight } from "lucide-react"

import { MenuGrid } from "@/components/menu/menu-grid"
import { MenuGridSkeleton } from "@/components/menu/menu-skeleton"
import { MenuEmptyState, MenuErrorState } from "@/components/menu/menu-states"
import { SectionHeading } from "@/components/shared/section-heading"
import { buttonVariants } from "@/components/ui/button"
import type { MenuItem } from "@/lib/menu"
import { getFeaturedMenuItems } from "@/lib/menu-queries"
import { cn } from "@/lib/utils"

export function FeaturedMenuSection() {
  return (
    <section
      id="featured-menu"
      className="relative overflow-hidden bg-background py-20 sm:py-24 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="absolute top-24 -left-40 size-80 rounded-full bg-orange-500/5 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Featured menu"
          title={
            <>
              Straight from the{" "}
              <span className="text-orange-600 dark:text-orange-400">fire</span>
            </>
          }
          description="A rotating line-up of the pies our diners can't stop ordering. Every item below is approved, in season and ready for the oven."
          action={
            <Link
              href="/menu"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 rounded-full px-5"
              )}
            >
              View full menu
              <ArrowRight aria-hidden="true" />
            </Link>
          }
        />

        <div className="mt-10 lg:mt-12">
          <Suspense fallback={<MenuGridSkeleton count={6} />}>
            <FeaturedMenuContent />
          </Suspense>
        </div>
      </div>
    </section>
  )
}

async function FeaturedMenuContent() {
  let items: MenuItem[]

  try {
    items = await getFeaturedMenuItems(6)
  } catch (error) {
    console.error("Failed to load featured menu items:", error)
    return <MenuErrorState />
  }

  if (items.length === 0) {
    return <MenuEmptyState />
  }

  return <MenuGrid items={items} />
}
