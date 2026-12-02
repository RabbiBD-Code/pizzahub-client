import Link from "next/link"
import { ShoppingBag, UtensilsCrossed } from "lucide-react"

import { CancelOrderButton } from "@/components/dashboard/customer/cancel-order-button"
import { DashboardEmptyState } from "@/components/dashboard/shared/empty-state"
import { DashboardPageHeader } from "@/components/dashboard/shared/page-header"
import { OrderCard } from "@/components/dashboard/shared/order-card"
import { OrderDetailsDialog } from "@/components/dashboard/shared/order-details-dialog"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { requireRole } from "@/lib/auth-guard"
import { getCustomerOrders } from "@/lib/order-queries"
import { canCancelOrder } from "@/lib/orders"

export default async function CustomerOrdersPage() {
  // Redirects visitors away unless they are a signed-in customer.
  await requireRole("customer")
  const orders = await getCustomerOrders(50)

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Customer workspace"
        title="My orders"
        description="Follow every pizza you have ordered from PizzaHub. Only pending orders can be cancelled."
        actions={
          <Link href="/menu" className={buttonVariants()}>
            <UtensilsCrossed aria-hidden="true" />
            Browse menu
          </Link>
        }
      />

      {orders.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <DashboardEmptyState
              icon={ShoppingBag}
              title="No orders yet"
              description="Once you place an order, its vendor, delivery details and status will appear here."
              action={
                <Link href="/menu" className={buttonVariants()}>
                  Browse the menu
                </Link>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => (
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
    </div>
  )
}
