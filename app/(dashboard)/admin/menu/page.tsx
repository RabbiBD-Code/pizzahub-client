import Image from "next/image"
import Link from "next/link"
import { MapPin, Search, Store, UtensilsCrossed } from "lucide-react"

import { MenuItemActions } from "@/components/dashboard/admin/menu-item-actions"
import { DashboardEmptyState } from "@/components/dashboard/shared/empty-state"
import { DashboardPageHeader } from "@/components/dashboard/shared/page-header"
import { Pagination } from "@/components/dashboard/shared/pagination"
import { MenuItemStatusBadge } from "@/components/dashboard/shared/status-badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { requireRole } from "@/lib/auth-guard"
import {
  formatMenuPrice,
  getMenuCategory,
  isMenuCategory,
  isMenuItemStatus,
  MENU_CATEGORIES,
  MENU_ITEM_STATUSES,
  menuItemStatus,
} from "@/lib/menu"
import {
  getVendorOptions,
  listMenuItemsForAdmin,
} from "@/lib/menu-queries"
import { formatOrderDate } from "@/lib/orders"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 10

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "")
}

type AdminMenuPageProps = {
  searchParams: Promise<{
    q?: string | string[]
    category?: string | string[]
    vendor?: string | string[]
    status?: string | string[]
    page?: string | string[]
  }>
}

export default async function AdminMenuPage({
  searchParams,
}: AdminMenuPageProps) {
  await requireRole("admin")
  const params = await searchParams
  const query = firstValue(params.q).trim()
  const rawCategory = firstValue(params.category)
  const category = isMenuCategory(rawCategory) ? rawCategory : undefined
  const rawStatus = firstValue(params.status)
  const status = isMenuItemStatus(rawStatus) ? rawStatus : undefined
  const vendorId = firstValue(params.vendor) || undefined
  const parsedPage = Number.parseInt(firstValue(params.page), 10)
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1

  const [result, vendors] = await Promise.all([
    listMenuItemsForAdmin({
      query: query || undefined,
      category,
      vendorId,
      status,
      page,
      pageSize: PAGE_SIZE,
    }),
    getVendorOptions(),
  ])

  const hasFilters = Boolean(query || category || vendorId || status)

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Administrator"
        title="Manage menu items"
        description={`${result.total} item${result.total === 1 ? "" : "s"} match your filters. Only approved, active items are publicly orderable.`}
      />

      <Card>
        <CardHeader>
          <CardTitle>Search and filter</CardTitle>
          <CardDescription>
            Search by item name, or narrow by category, vendor and status.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            action="/admin/menu"
            method="get"
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div className="space-y-1.5">
              <label
                htmlFor="q"
                className="text-xs font-medium text-muted-foreground"
              >
                Item name
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="q"
                  name="q"
                  defaultValue={query}
                  placeholder="Search items"
                  className="pl-8"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="category"
                className="text-xs font-medium text-muted-foreground"
              >
                Category
              </label>
              <select
                id="category"
                name="category"
                defaultValue={category ?? ""}
                className={cn(selectClass)}
              >
                <option value="">All categories</option>
                {MENU_CATEGORIES.map((entry) => (
                  <option key={entry.slug} value={entry.slug}>
                    {entry.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="vendor"
                className="text-xs font-medium text-muted-foreground"
              >
                Vendor
              </label>
              <select
                id="vendor"
                name="vendor"
                defaultValue={vendorId ?? ""}
                className={cn(selectClass)}
              >
                <option value="">All vendors</option>
                {vendors.map((vendor) => (
                  <option key={vendor.id} value={vendor.id}>
                    {vendor.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="status"
                className="text-xs font-medium text-muted-foreground"
              >
                Status
              </label>
              <select
                id="status"
                name="status"
                defaultValue={status ?? ""}
                className={cn(selectClass)}
              >
                <option value="">All statuses</option>
                {MENU_ITEM_STATUSES.map((entry) => (
                  <option key={entry} value={entry}>
                    {entry[0].toUpperCase() + entry.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
              <Button type="submit">Apply filters</Button>
              {hasFilters ? (
                <Link
                  href="/admin/menu"
                  className="inline-flex h-8 items-center rounded-lg border border-border px-2.5 text-sm hover:bg-muted"
                >
                  Reset
                </Link>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      {result.items.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <DashboardEmptyState
              icon={UtensilsCrossed}
              title="No menu items found"
              description={
                hasFilters
                  ? "No item matches these filters. Try a broader search."
                  : "Vendor submissions will appear here for review."
              }
              action={
                hasFilters ? (
                  <Link
                    href="/admin/menu"
                    className="inline-flex h-8 items-center rounded-lg border border-border px-2.5 text-sm hover:bg-muted"
                  >
                    Clear filters
                  </Link>
                ) : undefined
              }
            />
          </CardContent>
        </Card>
      ) : (
        <>
          <ul className="space-y-3">
            {result.items.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-4 rounded-xl border bg-card p-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="flex min-w-0 gap-3">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate font-semibold">{item.name}</h2>
                      <MenuItemStatusBadge
                        status={menuItemStatus(item)}
                        isActive={item.isActive !== false}
                      />
                    </div>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {getMenuCategory(item.category).label} ·{" "}
                      <span className="font-medium text-foreground">
                        {formatMenuPrice(item.price)}
                      </span>
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Store className="size-3" aria-hidden="true" />
                        {item.vendorName || "Unassigned vendor"}
                      </span>
                      {item.location ? (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3" aria-hidden="true" />
                          {item.location}
                        </span>
                      ) : null}
                      <span>Submitted {formatOrderDate(item.createdAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0">
                  <MenuItemActions item={item} />
                </div>
              </li>
            ))}
          </ul>

          <Pagination
            page={result.page}
            pageCount={result.pageCount}
            basePath="/admin/menu"
            params={{
              q: query || undefined,
              category,
              vendor: vendorId,
              status,
            }}
          />
        </>
      )}
    </div>
  )
}

const selectClass =
  "h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
