import type { Metadata } from "next"
import Link from "next/link"
import { SlidersHorizontal } from "lucide-react"

import { MenuGrid } from "@/components/menu/menu-grid"
import { MenuEmptyState, MenuErrorState } from "@/components/menu/menu-states"
import {
  getMenuCategory,
  isMenuCategory,
  MENU_CATEGORIES,
  type MenuItem,
} from "@/lib/menu"
import { getMenuItemsFromApi } from "@/lib/menu-api"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Browse the menu",
  description:
    "Explore wood-fired pizzas, sides, desserts and drinks from local PizzaHub kitchens.",
}

type MenuPageProps = {
  searchParams: Promise<{ category?: string | string[] }>
}

export default async function MenuPage({ searchParams }: MenuPageProps) {
  const params = await searchParams
  const rawCategory = Array.isArray(params.category)
    ? params.category[0]
    : params.category
  const activeCategory = isMenuCategory(rawCategory) ? rawCategory : undefined
  const activeCategoryMeta = activeCategory
    ? getMenuCategory(activeCategory)
    : undefined

  let items: MenuItem[] = []
  let failed = false

  try {
    items = await getMenuItemsFromApi({ category: activeCategory })
  } catch (error) {
    console.error("Failed to load the menu:", error)
    failed = true
  }

  return (
    <main>
      <section className="relative overflow-hidden border-b border-border/60 bg-muted/30 pt-14 pb-10 sm:pt-16 lg:pt-20">
        <div
          aria-hidden="true"
          className="absolute -top-24 right-0 size-80 rounded-full bg-orange-500/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.22em] text-orange-600 uppercase dark:text-orange-400">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
            Our menu
          </span>
          <h1 className="mt-3 max-w-3xl text-4xl font-black tracking-tight text-balance sm:text-5xl">
            Find your next{" "}
            <span className="text-orange-600 dark:text-orange-400">
              favourite slice.
            </span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">
            Every pizza, side and sweet below is approved and available right
            now. Pick a category or browse the whole kitchen.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          Filter by category
        </div>

        <div className="-mx-4 mt-4 no-scrollbar flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          <Link
            href="/menu"
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
              !activeCategory
                ? "border-transparent bg-orange-600 text-white shadow-lg shadow-orange-500/20"
                : "border-border bg-background text-muted-foreground hover:border-orange-500/40 hover:text-foreground"
            )}
          >
            All
          </Link>

          {MENU_CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              href={`/menu?category=${category.slug}`}
              className={cn(
                "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                activeCategory === category.slug
                  ? "border-transparent bg-orange-600 text-white shadow-lg shadow-orange-500/20"
                  : "border-border bg-background text-muted-foreground hover:border-orange-500/40 hover:text-foreground"
              )}
            >
              {category.label}
            </Link>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-5">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              {activeCategoryMeta?.label ?? "Everything on the menu"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {failed
                ? "The menu could not be loaded."
                : `${items.length} ${items.length === 1 ? "item" : "items"} available`}
            </p>
          </div>

          {activeCategory ? (
            <Link
              href="/menu"
              className="text-sm font-medium text-orange-600 hover:underline dark:text-orange-400"
            >
              Clear filter
            </Link>
          ) : null}
        </div>

        <div className="mt-8">
          {failed ? (
            <MenuErrorState />
          ) : items.length === 0 ? (
            <MenuEmptyState
              title={
                activeCategoryMeta
                  ? `No ${activeCategoryMeta.label.toLowerCase()} items yet`
                  : "The ovens are still warming up"
              }
              description={
                activeCategoryMeta
                  ? "Nothing approved in this category right now. Try another category or browse the full menu."
                  : undefined
              }
            />
          ) : (
            <MenuGrid items={items} />
          )}
        </div>
      </section>
    </main>
  )
}
