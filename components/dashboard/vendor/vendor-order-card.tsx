"use client"

import Image from "next/image"
import {
  CalendarDays,
  Check,
  Clock,
  Mail,
  MessageSquare,
  UserRound,
  X,
} from "lucide-react"

import { respondToOrderAction } from "@/app/(dashboard)/vendor/orders/actions"
import { ConfirmDialog } from "@/components/dashboard/shared/confirm-dialog"
import { OrderStatusBadge } from "@/components/dashboard/shared/status-badge"
import { Button } from "@/components/ui/button"
import { formatMenuPrice } from "@/lib/menu"
import { formatOrderDate, type Order } from "@/lib/orders"

/**
 * One incoming order in the vendor inbox. Accept/Reject only exist while the
 * order is still pending — the API rejects any other transition with a 409.
 */
export function VendorOrderCard({ order }: { order: Order }) {
  const unitPrice =
    order.itemPrice ??
    (order.quantity > 0 ? order.total / order.quantity : order.total)

  return (
    <article className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 gap-3">
        <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
          <Image
            src={order.itemImage}
            alt={order.itemName}
            fill
            sizes="64px"
            className="object-cover"
          />
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate font-semibold">{order.itemName}</h3>
            <OrderStatusBadge status={order.status} />
          </div>

          <p className="mt-0.5 text-sm text-muted-foreground">
            {order.quantity} × {formatMenuPrice(unitPrice)} ·{" "}
            <span className="font-semibold text-foreground">
              {formatMenuPrice(order.total)}
            </span>
          </p>

          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <UserRound className="size-3.5" aria-hidden="true" />
            {order.customerName}
          </p>

          {order.customerEmail ? (
            <p className="mt-1 flex items-center gap-1.5 text-xs break-all text-muted-foreground">
              <Mail className="size-3.5 shrink-0" aria-hidden="true" />
              {order.customerEmail}
            </p>
          ) : null}

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" aria-hidden="true" />
              Delivery {formatOrderDate(order.deliveryDate)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" aria-hidden="true" />
              Placed {formatOrderDate(order.createdAt)}
            </span>
          </div>

          {order.message ? (
            <p className="mt-2 max-w-xl rounded-lg border border-border/70 bg-muted/40 p-2.5 text-xs break-words text-muted-foreground">
              <span className="flex items-center gap-1.5 font-medium text-foreground">
                <MessageSquare className="size-3.5" aria-hidden="true" />
                Special instructions
              </span>
              <span className="mt-1 block">{order.message}</span>
            </p>
          ) : null}
        </div>
      </div>

      {order.status === "pending" ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
          <ConfirmDialog
            trigger={
              <Button size="sm">
                <Check aria-hidden="true" />
                Accept
              </Button>
            }
            title={`Accept ${order.itemName}?`}
            description={`${order.customerName} will be notified that you are preparing this order.`}
            confirmLabel="Accept order"
            onConfirm={() => respondToOrderAction(order.id, "accept")}
          />
          <ConfirmDialog
            trigger={
              <Button variant="destructive" size="sm">
                <X aria-hidden="true" />
                Reject
              </Button>
            }
            title={`Reject ${order.itemName}?`}
            description={`${order.customerName} will be notified that this order was rejected. This cannot be undone.`}
            confirmLabel="Reject order"
            destructive
            onConfirm={() => respondToOrderAction(order.id, "reject")}
          />
        </div>
      ) : null}
    </article>
  )
}
