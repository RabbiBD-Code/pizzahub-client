import Image from "next/image"
import { CalendarDays, MapPin, Store, UserRound } from "lucide-react"
import type { ReactNode } from "react"

import { OrderStatusBadge } from "@/components/dashboard/shared/status-badge"
import { formatMenuPrice } from "@/lib/menu"
import { formatOrderDate, type Order } from "@/lib/orders"

export function OrderCard({
  order,
  actions,
  showCustomer = false,
}: {
  order: Order
  actions?: ReactNode
  showCustomer?: boolean
}) {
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
            {order.quantity} × {formatMenuPrice(order.total / order.quantity)} ·{" "}
            <span className="font-semibold text-foreground">
              {formatMenuPrice(order.total)}
            </span>
          </p>

          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Store className="size-3.5" aria-hidden="true" />
            {order.vendorName}
          </p>

          {showCustomer ? (
            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <UserRound className="size-3.5" aria-hidden="true" />
              {order.customerName}
            </p>
          ) : null}

          <dl className="mt-3 grid gap-1.5 text-xs text-muted-foreground sm:grid-cols-2">
            <div className="flex items-start gap-1.5">
              <CalendarDays
                className="mt-0.5 size-3.5 shrink-0"
                aria-hidden="true"
              />
              <div>
                <dt className="sr-only">Delivery date</dt>
                <dd>Delivery {formatOrderDate(order.deliveryDate)}</dd>
              </div>
            </div>
            <div className="flex items-start gap-1.5">
              <MapPin
                className="mt-0.5 size-3.5 shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <dt className="sr-only">Delivery address</dt>
                <dd className="line-clamp-2 break-words">
                  {order.deliveryAddress || "No delivery address"}
                </dd>
              </div>
            </div>
          </dl>

          <p className="mt-2 text-[0.7rem] text-muted-foreground">
            Requested {formatOrderDate(order.createdAt)}
          </p>
        </div>
      </div>

      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      ) : null}
    </article>
  )
}
