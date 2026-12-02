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
import { formatOrderDate, type Order } from "@/lib/orders"

export function OrderDetailsDialog({ order }: { order: Order }) {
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
              {order.quantity} × {formatMenuPrice(order.total / order.quantity)}
            </p>
          </div>
          <div className="ml-auto">
            <OrderStatusBadge status={order.status} />
          </div>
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
      </DialogContent>
    </Dialog>
  )
}
