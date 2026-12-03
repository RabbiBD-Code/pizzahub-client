export const ORDER_STATUSES = [
  "pending",
  "accepted",
  "rejected",
  "cancelled",
] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export type OrderTimelineEntry = {
  status: OrderStatus
  at: string | null
}

export type Order = {
  id: string
  itemId: string
  itemName: string
  itemImage: string
  itemPrice?: number
  customerName: string
  customerId?: string
  customerEmail?: string
  vendorId: string
  vendorName: string
  quantity: number
  total: number
  status: OrderStatus
  deliveryAddress: string
  deliveryDate: string | null
  message?: string
  /** Newest last. Used by the order status timeline. */
  statusHistory?: OrderTimelineEntry[]
  createdAt: string
  updatedAt?: string | null
}

export type OrderStats = {
  total: number
  pending: number
  accepted: number
  rejected: number
  cancelled: number
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  return ORDER_STATUSES.includes(value as OrderStatus)
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Pending",
    className:
      "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  },
  accepted: {
    label: "Accepted",
    className:
      "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  },
  rejected: {
    label: "Rejected",
    className: "border-red-500/20 bg-red-500/10 text-red-700 dark:text-red-400",
  },
  cancelled: {
    label: "Cancelled",
    className: "border-border bg-muted text-muted-foreground",
  },
}

export function canCancelOrder(status: OrderStatus): boolean {
  return status === "pending"
}

/** The four stops an order passes through, in order. */
export const ORDER_TIMELINE_STEPS = [
  "pending",
  "accepted",
  "rejected",
  "cancelled",
] as const

export type OrderTimelineStep = (typeof ORDER_TIMELINE_STEPS)[number]

/**
 * The status timeline shown on the order details view.
 *
 * Every order starts at `pending` and ends at one terminal status
 * (`accepted`, `rejected` or `cancelled`), so the timeline is always two
 * stops: Placed, then the outcome.
 */
export function buildOrderTimeline(order: Order) {
  const atFor = (status: OrderStatus): string | null => {
    const entry = (order.statusHistory ?? []).find(
      (item) => item.status === status
    )
    return entry?.at ?? null
  }

  const outcome: OrderStatus =
    order.status === "pending" ? "pending" : order.status

  const steps: {
    key: OrderStatus
    label: string
    className: string
    at: string | null
    state: "done" | "current" | "upcoming"
  }[] = [
    {
      key: "pending",
      label: "Order placed",
      className: ORDER_STATUS_META.pending.className,
      at: atFor("pending") ?? order.createdAt,
      state: order.status === "pending" ? "current" : "done",
    },
    {
      key: outcome,
      label:
        order.status === "pending"
          ? "Awaiting vendor"
          : ORDER_STATUS_META[order.status].label,
      className: ORDER_STATUS_META[order.status].className,
      at: order.status === "pending" ? null : atFor(outcome),
      state: order.status === "pending" ? "upcoming" : "current",
    },
  ]

  return steps
}

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
})

export function formatOrderDate(value: string | Date | null | undefined) {
  if (!value) return "—"
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return dateFormatter.format(date)
}
