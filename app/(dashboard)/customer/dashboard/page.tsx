import Link from "next/link"
import {
  CheckCircle2,
  Clock3,
  ShoppingBag,
  UtensilsCrossed,
  XCircle,
} from "lucide-react"

import { CancelOrderButton } from "@/components/dashboard/customer/cancel-order-button"
import { DashboardEmptyState } from "@/components/dashboard/shared/empty-state"
import { DashboardPageHeader } from "@/components/dashboard/shared/page-header"
import { OrderCard } from "@/components/dashboard/shared/order-card"
import { OrderDetailsDialog } from "@/components/dashboard/shared/order-details-dialog"
import { StatCard } from "@/components/dashboard/shared/stat-card"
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
import { getCustomerOrderStats, getCustomerOrders } from "@/lib/order-queries"
import { canCancelOrder } from "@/lib/orders"

export default async function CustomerDashboardPage() {
  const user = await requireRole("customer")
  const [stats, recentOrders] = await Promise.all([
    getCustomerOrderStats(),
    getCustomerOrders(5),
  ])

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Customer workspace"
        title={`Welcome back, ${user.name || "pizza lover"}!`}
        description="Track your orders and find your next favourite slice."
        actions={
          <Link href="/menu" className={buttonVariants()}>
            <UtensilsCrossed aria-hidden="true" />
            Browse menu
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total orders"
          value={stats.total}
          description="Every order you have placed"
          icon={ShoppingBag}
        />
        <StatCard
          label="Pending orders"
          value={stats.pending}
          description="Waiting for vendor acceptance"
          icon={Clock3}
          tone="amber"
        />
        <StatCard
          label="Accepted orders"
          value={stats.accepted}
          description="Confirmed by the vendor"
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          label="Rejected orders"
          value={stats.rejected}
          description="Declined by the vendor"
          icon={XCircle}
          tone="red"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent orders</CardTitle>
          <CardDescription>
            Your latest requests and their current status.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {recentOrders.length === 0 ? (
            <DashboardEmptyState
              icon={ShoppingBag}
              title="No orders yet"
              description="Once you place an order, its status will appear here."
              action={
                <Link href="/menu" className={buttonVariants()}>
                  Browse the menu
                </Link>
              }
            />
          ) : (
            <ul className="space-y-3">
              {recentOrders.map((order) => (
                <li key={order.id}>
                  <OrderCard
                    order={order}
                    actions={
                      <>
                        <OrderDetailsDialog order={order} />
                        {canCancelOrder(order.status) ? (
                          <CancelOrderButton
                            orderId={order.id}
                            itemName={order.itemName}
                          />
                        ) : null}
                      </>
                    }
                  />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
        <CardFooter className="justify-end">
          <Link
            href="/customer/orders"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            View all orders
          </Link>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Quick navigation</CardTitle>
          <CardDescription>
            Everything you need for your next pizza night.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Link href="/customer/orders" className={buttonVariants()}>
            My orders
          </Link>
          <Link href="/menu" className={buttonVariants({ variant: "outline" })}>
            Browse local menu
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}
