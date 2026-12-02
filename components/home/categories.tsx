import { Suspense } from "react"

import { CategoryGrid } from "@/components/home/category-grid"
import { SectionHeading } from "@/components/shared/section-heading"
import { Skeleton } from "@/components/ui/skeleton"
import { getMenuCategoryCounts } from "@/lib/menu-queries"
import type { MenuCategorySlug } from "@/lib/menu"

export function CategoriesSection() {
  return (
    <section
      id="categories"
      className="relative overflow-hidden bg-muted/30 py-20 sm:py-24 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="absolute -right-32 bottom-0 size-80 rounded-full bg-orange-500/5 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          align="center"
          eyebrow="Pizza categories"
          title={
            <>
              Find your{" "}
              <span className="text-orange-600 dark:text-orange-400">
                perfect slice
              </span>
            </>
          }
          description="From timeless classics to bold chef specials — plus the sides, sips and sweets that make a meal complete."
        />

        <div className="mt-10 lg:mt-12">
          <Suspense fallback={<CategoryGridSkeleton />}>
            <CategoriesContent />
          </Suspense>
        </div>
      </div>
    </section>
  )
}

async function CategoriesContent() {
  let counts: Record<MenuCategorySlug, number> | undefined

  try {
    counts = await getMenuCategoryCounts()
  } catch (error) {
    // Counts are a nice-to-have; the category grid still renders without them.
    console.error("Failed to load menu category counts:", error)
  }

  return <CategoryGrid counts={counts} />
}

function CategoryGridSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-6"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="min-h-44 rounded-3xl border border-border/70 bg-card p-5"
        >
          <Skeleton className="size-11 rounded-2xl" />
          <Skeleton className="mt-4 h-5 w-24" />
          <Skeleton className="mt-2 h-3 w-full" />
          <Skeleton className="mt-1.5 h-3 w-4/5" />
          <div className="mt-6 flex items-center justify-between">
            <Skeleton className="h-3 w-12" />
            <Skeleton className="size-4 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  )
}
