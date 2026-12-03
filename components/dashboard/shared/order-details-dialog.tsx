"use client"

import Image from "next/image"
import { CalendarDays, MapPin, ReceiptText, Store } from "lucide-react"

import { OrderStatusBadge } from "@/components/dashboard/shared/status-badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { formatMenuPrice } from "@/lib/menu"
import { buildOrderTimeline, formatOrderDate, type Order } from "@/lib/orders"
import { cn } from "@/lib/utils"

/** Two-stop status timeline: placed, then whatever the vendor decided. */
function OrderTimeline({ order }: { order: Order }) {
  const steps = buildOrderTimeline(order)

  return (
    <ol className="space-y-0">
      {steps.map((step, index) => (
        <li
          key={`${step.key}-${index}`}
          className="relative flex gap-3 pb-4 last:pb-0"
        >
          <span className="relative flex flex-col items-center">
            <span
              className={cn(
                "size-3 rounded-full ring-4 ring-background",
                step.state === "upcoming"
                  ? "bg-border"
                  : step.key === "accepted"
                    ? "bg-emerald-500"
                    : step.key === "rejected"
                      ? "bg-red-500"
                      : step.key === "cancelled"
                        ? "bg-muted-foreground"
                        : "bg-amber-500"
              )}
            />
            {index < steps.length - 1 ? (
              <span
                className={cn(
                  "absolute top-3 h-full w-px",
                  steps[index + 1].state === "upcoming"
                    ? "bg-border"
                    : "bg-foreground/30"
                )}
                aria-hidden="true"
              />
            ) : null}
          </span>

          <span className="-mt-0.5 flex min-w-0 flex-1 flex-col">
            <span
              className={cn(
                "text-sm font-medium",
                step.state === "upcoming" && "text-muted-foreground"
              )}
            >
              {step.label}
            </span>
            <span className="text-xs text-muted-foreground">
              {step.at
                ? new Date(step.at).toLocaleString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "Waiting…"}
            </span>
          </span>
        </li>
      ))}
    </ol>
  )
}

export function OrderDetailsDialog({ order }: { order: Order }) {
  const unitPrice =
    order.itemPrice ??
    (order.quantity > 0 ? order.total / order.quantity : order.total)

  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <ReceiptText aria-hidden="true" />
        Details
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Order details</DialogTitle>
          <DialogDescription>
            Requested {formatOrderDate(order.createdAt)}
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-3 rounded-lg border bg-muted/30 p-3">
          <div className="relative size-14 shrink-0 overflow-hidden rounded-md bg-muted">
            <Image
              src={order.itemImage}
              alt={order.itemName}
              fill
              sizes="56px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold">{order.itemName}</p>
            <p className="text-xs text-muted-foreground">
              {order.quantity} × {formatMenuPrice(unitPrice)}
            </p>
          </div>
          <div className="ml-auto">
            <OrderStatusBadge status={order.status} />
          </div>
        </div>

        <div className="rounded-lg border bg-muted/20 p-3">
          <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Status timeline
          </p>
          <OrderTimeline order={order} />
        </div>

        <dl className="grid gap-3 text-sm">
          <div className="flex items-start justify-between gap-4">
            <dt className="text-muted-foreground">Vendor</dt>
            <dd className="flex items-center gap-1.5 text-right font-medium">
              <Store className="size-3.5" aria-hidden="true" />
              {order.vendorName}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-4">
            <dt className="text-muted-foreground">Total</dt>
            <dd className="font-semibold">{formatMenuPrice(order.total)}</dd>
          </div>
          <div className="flex items-start justify-between gap-4">
            <dt className="text-muted-foreground">Delivery date</dt>
            <dd className="flex items-center gap-1.5 text-right font-medium">
              <CalendarDays className="size-3.5" aria-hidden="true" />
              {formatOrderDate(order.deliveryDate)}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-4">
            <dt className="text-muted-foreground">Address</dt>
            <dd className="flex max-w-[60%] items-start gap-1.5 text-right font-medium">
              <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              <span className="break-words">
                {order.deliveryAddress || "No delivery address"}
              </span>
            </dd>
          </div>
          <div className="flex items-start justify-between gap-4">
            <dt className="text-muted-foreground">Customer</dt>
            <dd className="text-right font-medium">{order.customerName}</dd>
          </div>
        </dl>

        {order.message ? (
          <div className="rounded-lg border border-border/70 bg-muted/40 p-3">
            <p className="text-xs font-semibold text-muted-foreground">
              Special instructions
            </p>
            <p className="mt-1 text-sm break-words text-muted-foreground">
              {order.message}
            </p>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
