import Image from "next/image"
import Link from "next/link"
import { CheckCircle2, CirclePlus, MapPin, UtensilsCrossed } from "lucide-react"

import { DashboardEmptyState } from "@/components/dashboard/shared/empty-state"
import { DashboardPageHeader } from "@/components/dashboard/shared/page-header"
import {
  MenuItemStatusBadge,
  PlanBadge,
} from "@/components/dashboard/shared/status-badge"
import { VendorMenuItemActions } from "@/components/dashboard/vendor/menu-item-actions"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { requireRole } from "@/lib/auth-guard"
import { formatMenuPrice, getMenuCategory, menuItemStatus } from "@/lib/menu"
import { getVendorMenuItems } from "@/lib/menu-queries"
import { getVendorPlanUsage } from "@/lib/plan-limits"
import { formatOrderDate } from "@/lib/orders"
import { formatActiveItemLimit } from "@/lib/subscription"

type VendorMenuPageProps = {
  searchParams: Promise<{
    created?: string | string[]
    updated?: string | string[]
  }>
}

function firstValue(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value
}

export default async function VendorMenuPage({
  searchParams,
}: VendorMenuPageProps) {
  const user = await requireRole("vendor")
  const params = await searchParams
  const created = firstValue(params.created)
  const updated = firstValue(params.updated)

  const [items, planUsage] = await Promise.all([
    getVendorMenuItems(user.id),
    getVendorPlanUsage(user.id),
  ])

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Vendor workspace"
        title="My menu"
        description="Every item you have submitted, including review status."
        actions={
          <>
            <PlanBadge plan={planUsage.plan} />
            <Link href="/vendor/menu/new" className={buttonVariants()}>
              <CirclePlus aria-hidden="true" />
              Add menu item
            </Link>
          </>
        }
      />

      {created ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-800 dark:text-emerald-300"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            <strong>{created}</strong> was submitted and is now pending admin
            review. It will appear on the public menu once approved.
          </p>
        </div>
      ) : null}

      {updated ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-sky-500/30 bg-sky-500/10 p-4 text-sm text-sky-800 dark:text-sky-300"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            <strong>{updated}</strong> was updated. Changes are live right away
            if the item was already approved.
          </p>
        </div>
      ) : null}

      <Card size="sm" className="bg-muted/30">
        <CardContent className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm">
            <span className="font-semibold">{planUsage.activeItems}</span> of{" "}
            <span className="font-semibold">
              {formatActiveItemLimit(planUsage.plan)}
            </span>{" "}
            active items used on the {planUsage.plan} plan.
          </p>
          <Link
            href="/vendor/subscription"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Manage plan
          </Link>
        </CardContent>
      </Card>

      {items.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <DashboardEmptyState
              icon={UtensilsCrossed}
              title="Your menu is empty"
              description="Add your first pizza, side or drink. New items start as pending and need admin approval before going live."
              action={
                <Link href="/vendor/menu/new" className={buttonVariants()}>
                  <CirclePlus aria-hidden="true" />
                  Add your first item
                </Link>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 gap-3">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate font-semibold">{item.name}</h2>
                    <MenuItemStatusBadge
                      status={menuItemStatus(item)}
                      isActive={item.isActive !== false}
                    />
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {getMenuCategory(item.category).label} ·{" "}
                    <span className="font-medium text-foreground">
                      {formatMenuPrice(item.price)}
                    </span>
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    {item.location ? (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3" aria-hidden="true" />
                        {item.location}
                      </span>
                    ) : null}
                    <span>Submitted {formatOrderDate(item.createdAt)}</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-start gap-3 sm:items-end">
                <div className="text-xs text-muted-foreground sm:text-right">
                  {menuItemStatus(item) === "pending"
                    ? "Waiting for admin review"
                    : menuItemStatus(item) === "rejected"
                      ? "Rejected by admin"
                      : item.isActive === false
                        ? "Approved but unpublished"
                        : "Live on the public menu"}
                </div>
                <VendorMenuItemActions
                  item={{ id: item.id, name: item.name }}
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
