import type { Metadata } from "next"
import Link from "next/link"
import { SlidersHorizontal } from "lucide-react"

import { MenuFilterBar } from "@/components/menu/menu-filter-bar"
import { MenuGrid } from "@/components/menu/menu-grid"
import { MenuEmptyState, MenuErrorState } from "@/components/menu/menu-states"
import { Pagination } from "@/components/dashboard/shared/pagination"
import {
  getMenuCategory,
  isMenuCategory,
  isMenuSort,
  MENU_CATEGORIES,
  type MenuItem,
} from "@/lib/menu"
import { queryMenuItems } from "@/lib/menu-api"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Browse the menu",
  description:
    "Explore wood-fired pizzas, sides, desserts and drinks from local PizzaHub kitchens.",
}

const PAGE_SIZE = 12

type MenuPageProps = {
  searchParams: Promise<{
    category?: string | string[]
    search?: string | string[]
    location?: string | string[]
    sort?: string | string[]
    page?: string | string[]
  }>
}

function firstValue(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value
}

function hrefWith(
  current: Record<string, string>,
  overrides: Record<string, string>
) {
  const params = new URLSearchParams()

  for (const [key, value] of Object.entries({ ...current, ...overrides })) {
    if (value) params.set(key, value)
  }

  return `/menu${params.toString() ? `?${params}` : ""}`
}

export default async function MenuPage({ searchParams }: MenuPageProps) {
  const params = await searchParams

  const rawCategory = firstValue(params.category)
  const activeCategory = isMenuCategory(rawCategory) ? rawCategory : undefined
  const activeCategoryMeta = activeCategory
    ? getMenuCategory(activeCategory)
    : undefined

  const search = firstValue(params.search)?.trim() ?? ""
  const location = firstValue(params.location)?.trim() ?? ""
  const rawSort = firstValue(params.sort) ?? ""
  const sort = isMenuSort(rawSort) ? rawSort : ""

  const parsedPage = Number.parseInt(firstValue(params.page) ?? "1", 10)
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1

  const currentFilters = {
    category: activeCategory ?? "",
    search,
    location,
    sort,
  }

  let items: MenuItem[] = []
  let total = 0
  let pageCount = 1
  let failed = false

  try {
    const result = await queryMenuItems({
      category: activeCategory,
      search,
      location,
      sort,
      page,
      pageSize: PAGE_SIZE,
    })

    items = result.items
    total = result.total
    pageCount = result.pageCount
  } catch (error) {
    console.error("Failed to load the menu:", error)
    failed = true
  }

  const hasFilters = Boolean(search || location || activeCategory)
  const shownPage = Math.min(page, pageCount)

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
            href={hrefWith(currentFilters, { category: "" })}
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
              href={hrefWith(currentFilters, { category: category.slug })}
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

        <div className="mt-5">
          <MenuFilterBar search={search} location={location} sort={sort} />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-5">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              {activeCategoryMeta?.label ?? "Everything on the menu"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {failed
                ? "The menu could not be loaded."
                : `${total} ${total === 1 ? "item" : "items"} available`}
            </p>
          </div>

          {hasFilters ? (
            <Link
              href="/menu"
              className="text-sm font-medium text-orange-600 hover:underline dark:text-orange-400"
            >
              Clear all filters
            </Link>
          ) : null}
        </div>

        <div className="mt-8">
          {failed ? (
            <MenuErrorState />
          ) : items.length === 0 ? (
            <MenuEmptyState
              title={
                hasFilters
                  ? "No items match those filters"
                  : activeCategoryMeta
                    ? `No ${activeCategoryMeta.label.toLowerCase()} items yet`
                    : "The ovens are still warming up"
              }
              description={
                hasFilters
                  ? "Try a different search term, location or category."
                  : activeCategoryMeta
                    ? "Nothing approved in this category right now. Try another category or browse the full menu."
                    : undefined
              }
              action={
                hasFilters ? (
                  <Link
                    href="/menu"
                    className="text-sm font-medium text-orange-600 hover:underline dark:text-orange-400"
                  >
                    Clear all filters
                  </Link>
                ) : undefined
              }
            />
          ) : (
            <>
              <MenuGrid items={items} />
              <div className="mt-8">
                <Pagination
                  page={shownPage}
                  pageCount={pageCount}
                  basePath="/menu"
                  params={currentFilters}
                />
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  )
}
