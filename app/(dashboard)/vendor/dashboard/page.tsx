import Link from "next/link"
import {
  ArrowRight,
  CheckCircle2,
  CirclePlus,
  ClipboardList,
  Crown,
  ShoppingBag,
  UtensilsCrossed,
} from "lucide-react"

import { DashboardEmptyState } from "@/components/dashboard/shared/empty-state"
import { DashboardPageHeader } from "@/components/dashboard/shared/page-header"
import { OrderCard } from "@/components/dashboard/shared/order-card"
import { StatCard } from "@/components/dashboard/shared/stat-card"
import {
  MenuItemStatusBadge,
  PlanBadge,
} from "@/components/dashboard/shared/status-badge"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { requireRole } from "@/lib/auth-guard"
import { getMenuCategory, menuItemStatus } from "@/lib/menu"
import {
  getVendorMenuStats,
  getVendorRecentMenuItems,
} from "@/lib/menu-queries"
import { getVendorOrderStats, getVendorRecentOrders } from "@/lib/order-queries"
import { getVendorPlanUsage } from "@/lib/plan-limits"
import { formatOrderDate } from "@/lib/orders"
import { formatActiveItemLimit } from "@/lib/subscription"
import { cn } from "@/lib/utils"

export default async function VendorDashboardPage() {
  const user = await requireRole("vendor")

  const [menuStats, orderStats, planUsage, recentOrders, recentItems] =
    await Promise.all([
      getVendorMenuStats(user.id),
      getVendorOrderStats(),
      getVendorPlanUsage(user.id),
      getVendorRecentOrders(5),
      getVendorRecentMenuItems(user.id, 5),
    ])

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Vendor workspace"
        title={`Welcome back, ${user.name || "vendor"}!`}
        description="Track your menu, orders and subscription from one place."
        actions={
          <>
            <PlanBadge plan={planUsage.plan} />
            <Link
              href="/vendor/menu/new"
              className={cn(buttonVariants(), "shrink-0")}
            >
              <CirclePlus aria-hidden="true" />
              Add menu item
            </Link>
          </>
        }
      />

      <Link
        href="/vendor/orders"
        className="group flex flex-col gap-4 rounded-xl border border-orange-500/30 bg-orange-500/10 p-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-orange-600 text-white">
            <ShoppingBag className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.18em] text-orange-600 uppercase dark:text-orange-400">
              New orders
            </p>
            <p className="mt-1 text-lg font-semibold">
              {orderStats.pending === 0
                ? "No pending orders right now"
                : `${orderStats.pending} pending ${orderStats.pending === 1 ? "order" : "orders"} waiting for you`}
            </p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Open the order inbox to accept or reject incoming orders.
            </p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-orange-700 dark:text-orange-300">
          View orders
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </Link>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total menu items"
          value={menuStats.total}
          description={`${menuStats.pending} awaiting review`}
          icon={UtensilsCrossed}
        />
        <StatCard
          label="Active items"
          value={menuStats.active}
          description={`${menuStats.active} of ${formatActiveItemLimit(planUsage.plan)} used`}
          icon={ClipboardList}
          tone="emerald"
        />
        <StatCard
          label="Pending orders"
          value={orderStats.pending}
          description="Waiting for your response"
          icon={ShoppingBag}
          tone="amber"
        />
        <StatCard
          label="Accepted orders"
          value={orderStats.accepted}
          description="Confirmed for preparation"
          icon={CheckCircle2}
          tone="blue"
        />
        <StatCard
          label="Subscription plan"
          value={planUsage.plan === "premium" ? "Premium" : "Free"}
          description={
            planUsage.plan === "premium"
              ? "Unlimited active items"
              : `${formatActiveItemLimit(planUsage.plan)} active item limit`
          }
          icon={Crown}
          tone="violet"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Recent orders</CardTitle>
            <CardDescription>
              The latest orders placed with your kitchen.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <DashboardEmptyState
                icon={ShoppingBag}
                title="No orders yet"
                description="New customer orders will appear here as soon as they arrive."
              />
            ) : (
              <ul className="space-y-3">
                {recentOrders.map((order) => (
                  <li key={order.id}>
                    <OrderCard order={order} showCustomer />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
          <CardFooter className="justify-end">
            <Link
              href="/vendor/orders"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              View all orders
            </Link>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent menu items</CardTitle>
            <CardDescription>
              Your newest submissions and their review status.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentItems.length === 0 ? (
              <DashboardEmptyState
                icon={UtensilsCrossed}
                title="No menu items yet"
                description="Add your first item to start taking orders."
                action={
                  <Link
                    href="/vendor/menu/new"
                    className={buttonVariants({ size: "sm" })}
                  >
                    Add menu item
                  </Link>
                }
              />
            ) : (
              <ul className="space-y-3">
                {recentItems.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-lg border bg-muted/20 p-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {item.name}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {getMenuCategory(item.category).label} ·{" "}
                          {formatOrderDate(item.createdAt)}
                        </p>
                      </div>
                      <MenuItemStatusBadge
                        status={menuItemStatus(item)}
                        isActive={item.isActive !== false}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
          <CardFooter className="justify-end">
            <Link
              href="/vendor/menu"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              View all items
            </Link>
          </CardFooter>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick actions</CardTitle>
          <CardDescription>
            Keep your storefront fresh and your plan in check.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Link href="/vendor/menu/new" className={buttonVariants()}>
            <CirclePlus aria-hidden="true" />
            Add menu item
          </Link>
          <Link
            href="/vendor/menu"
            className={buttonVariants({ variant: "outline" })}
          >
            Manage menu
          </Link>
          <Link
            href="/vendor/subscription"
            className={buttonVariants({ variant: "outline" })}
          >
            <Crown aria-hidden="true" />
            View subscription
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}
