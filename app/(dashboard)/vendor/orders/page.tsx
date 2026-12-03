import Link from "next/link"
import { LayoutDashboard, ShoppingBag } from "lucide-react"

import { VendorOrderCard } from "@/components/dashboard/vendor/vendor-order-card"
import { DashboardEmptyState } from "@/components/dashboard/shared/empty-state"
import { DashboardPageHeader } from "@/components/dashboard/shared/page-header"
import { Pagination } from "@/components/dashboard/shared/pagination"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { requireRole } from "@/lib/auth-guard"
import { listVendorOrders } from "@/lib/order-queries"
import { isOrderStatus, ORDER_STATUSES, ORDER_STATUS_META } from "@/lib/orders"
import { cn } from "@/lib/utils"

type VendorOrdersPageProps = {
  searchParams: Promise<{
    page?: string | string[]
    status?: string | string[]
  }>
}

const PAGE_SIZE = 10

const STATUS_FILTERS = [
  { key: "all", label: "All" },
  ...ORDER_STATUSES.map((status) => ({
    key: status as string,
    label: ORDER_STATUS_META[status].label,
  })),
]

function firstValue(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value
}

export default async function VendorOrdersPage({
  searchParams,
}: VendorOrdersPageProps) {
  // Redirects visitors away unless they are a signed-in vendor.
  await requireRole("vendor")
  const params = await searchParams

  const rawStatus = firstValue(params.status)
  const status = rawStatus && isOrderStatus(rawStatus) ? rawStatus : undefined

  const parsedPage = Number.parseInt(firstValue(params.page) ?? "1", 10)
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1

  let payload = await listVendorOrders({
    status,
    page,
    pageSize: PAGE_SIZE,
  })

  // Hand-edited page numbers past the end land back on the last real page.
  if (payload.pageCount > 0 && payload.page > payload.pageCount) {
    payload = await listVendorOrders({
      status,
      page: payload.pageCount,
      pageSize: PAGE_SIZE,
    })
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Vendor workspace"
        title="Orders"
        description="Review every order placed with your kitchen. Pending orders need your decision before the customer is notified."
        actions={
          <Link
            href="/vendor/dashboard"
            className={buttonVariants({ variant: "outline" })}
          >
            <LayoutDashboard aria-hidden="true" />
            Back to dashboard
          </Link>
        }
      />

      <nav
        aria-label="Filter orders by status"
        className="flex flex-wrap items-center gap-2"
      >
        {STATUS_FILTERS.map((filter) => {
          const active =
            filter.key === "all" ? status === undefined : status === filter.key

          return (
            <Link
              key={filter.key}
              href={
                filter.key === "all"
                  ? "/vendor/orders"
                  : `/vendor/orders?status=${filter.key}`
              }
              aria-current={active ? "page" : undefined}
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                active &&
                  "border-transparent bg-primary text-primary-foreground hover:bg-primary/80"
              )}
            >
              {filter.label}
            </Link>
          )
        })}
        <p className="ml-auto text-sm text-muted-foreground">
          {payload.total} {payload.total === 1 ? "order" : "orders"}
        </p>
      </nav>

      {payload.orders.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <DashboardEmptyState
              icon={ShoppingBag}
              title={
                status
                  ? `No ${ORDER_STATUS_META[status].label.toLowerCase()} orders`
                  : "No orders yet"
              }
              description={
                status
                  ? "No orders match this filter. Try another status or view all orders."
                  : "New customer orders will appear here as soon as they arrive."
              }
              action={
                status ? (
                  <Link
                    href="/vendor/orders"
                    className={buttonVariants({ variant: "outline" })}
                  >
                    View all orders
                  </Link>
                ) : undefined
              }
            />
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-3">
          {payload.orders.map((order) => (
            <li key={order.id}>
              <VendorOrderCard order={order} />
            </li>
          ))}
        </ul>
      )}

      <Pagination
        page={payload.page}
        pageCount={payload.pageCount}
        basePath="/vendor/orders"
        params={status ? { status } : {}}
      />
    </div>
  )
}
