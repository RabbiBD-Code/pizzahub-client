import { Crown, Sparkles } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  MENU_ITEM_STATUS_META,
  type MenuItemStatus,
} from "@/lib/menu"
import { ORDER_STATUS_META, type OrderStatus } from "@/lib/orders"
import type { SubscriptionPlan } from "@/lib/types/type"
import { cn } from "@/lib/utils"

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const meta = ORDER_STATUS_META[status]

  return (
    <Badge variant="outline" className={cn("font-medium", meta.className)}>
      {meta.label}
    </Badge>
  )
}

export function MenuItemStatusBadge({
  status,
  isActive = true,
}: {
  status: MenuItemStatus
  isActive?: boolean
}) {
  const meta = MENU_ITEM_STATUS_META[status]

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Badge variant="outline" className={cn("font-medium", meta.className)}>
        {meta.label}
      </Badge>
      {status === "approved" ? (
        <Badge variant="outline" className="text-muted-foreground">
          {isActive ? "Live" : "Unpublished"}
        </Badge>
      ) : null}
    </div>
  )
}

export function PlanBadge({ plan }: { plan: SubscriptionPlan }) {
  if (plan === "premium") {
    return (
      <Badge className="border-0 bg-gradient-to-r from-amber-500 to-orange-500 text-white">
        <Crown aria-hidden="true" />
        Premium
      </Badge>
    )
  }

  return (
    <Badge variant="secondary">
      <Sparkles aria-hidden="true" />
      Free plan
    </Badge>
  )
}
