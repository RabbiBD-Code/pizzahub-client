import Link from "next/link"
import {
  ClipboardList,
  ShieldBan,
  Sparkles,
  Store,
  Users,
  UtensilsCrossed,
} from "lucide-react"

import { DashboardEmptyState } from "@/components/dashboard/shared/empty-state"
import { DashboardPageHeader } from "@/components/dashboard/shared/page-header"
import { StatCard } from "@/components/dashboard/shared/stat-card"
import { MenuItemStatusBadge } from "@/components/dashboard/shared/status-badge"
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
import {
  getMenuTotals,
  listMenuItemsForAdmin,
} from "@/lib/menu-queries"
import { getUserStats } from "@/lib/users-queries"
import { menuItemStatus } from "@/lib/menu"
import { formatOrderDate } from "@/lib/orders"

export default async function AdminDashboardPage() {
  const user = await requireRole("admin")
  const [userStats, menuTotals, pendingItems] = await Promise.all([
    getUserStats(),
    getMenuTotals(),
    listMenuItemsForAdmin({ status: "pending", pageSize: 5 }),
  ])

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Administrator"
        title={`Welcome back, ${user.name || "admin"}!`}
        description="Oversee users, vendors and menu submissions across PizzaHub."
        actions={
          <>
            <Link
              href="/admin/users"
              className={buttonVariants({ variant: "outline" })}
            >
              <Users aria-hidden="true" />
              Manage users
            </Link>
            <Link href="/admin/menu" className={buttonVariants()}>
              <ClipboardList aria-hidden="true" />
              Review menu
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Registered users"
          value={userStats.total}
          description={`${userStats.blocked} blocked`}
          icon={Users}
          tone="blue"
        />
        <StatCard
          label="Vendors"
          value={userStats.vendors}
          description="Restaurants selling on PizzaHub"
          icon={Store}
          tone="orange"
        />
        <StatCard
          label="Menu items"
          value={menuTotals.total}
          description={`${menuTotals.active} live right now`}
          icon={UtensilsCrossed}
          tone="emerald"
        />
        <StatCard
          label="Pending reviews"
          value={menuTotals.pending}
          description="Submissions waiting for approval"
          icon={ClipboardList}
          tone="amber"
        />
        <StatCard
          label="Blocked accounts"
          value={userStats.blocked}
          description="Cannot use protected features"
          icon={ShieldBan}
          tone="red"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pending menu items</CardTitle>
          <CardDescription>
            Approve or reject the newest vendor submissions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {pendingItems.items.length === 0 ? (
            <DashboardEmptyState
              icon={Sparkles}
              title="Nothing to review"
              description="Every vendor submission has been reviewed. New items will appear here."
            />
          ) : (
            <ul className="space-y-3">
              {pendingItems.items.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-2 rounded-lg border bg-muted/20 p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{item.name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.vendorName || "Unassigned vendor"} ·{" "}
                      {item.location || "No location"} · submitted{" "}
                      {formatOrderDate(item.createdAt)}
                    </p>
                  </div>
                  <MenuItemStatusBadge
                    status={menuItemStatus(item)}
                    isActive={item.isActive !== false}
                  />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
        <CardFooter className="justify-end">
          <Link
            href="/admin/menu?status=pending"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Open review queue
          </Link>
        </CardFooter>
      </Card>
    </div>
  )
}
