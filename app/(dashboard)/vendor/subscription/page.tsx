import { Check, Crown, Sparkles } from "lucide-react"

import { DashboardPageHeader } from "@/components/dashboard/shared/page-header"
import { PlanBadge } from "@/components/dashboard/shared/status-badge"
import { UpgradeToPremiumButton } from "@/components/dashboard/vendor/upgrade-button"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { requireRole } from "@/lib/auth-guard"
import { formatMinorUnits } from "@/lib/money"
import { getVendorPlanUsage } from "@/lib/plan-limits"
import {
  getPlanUsage,
  getVendorTransactions,
  type Transaction,
} from "@/lib/payment-queries"
import {
  formatActiveItemLimit,
  getPlanDefinition,
  SUBSCRIPTION_PLANS,
} from "@/lib/subscription"
import { cn } from "@/lib/utils"

const TRANSACTION_STATUS_META: Record<
  Transaction["status"],
  { label: string; className: string }
> = {
  succeeded: {
    label: "Succeeded",
    className:
      "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  },
  pending: {
    label: "Pending",
    className:
      "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  },
  expired: {
    label: "Expired",
    className: "border-border bg-muted text-muted-foreground",
  },
}

function formatDate(value: string | null): string {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export default async function VendorSubscriptionPage() {
  const user = await requireRole("vendor")

  const [planUsage, usage, history] = await Promise.all([
    getVendorPlanUsage(user.id),
    getPlanUsage(),
    getVendorTransactions().catch(() => ({
      transactions: [] as Transaction[],
    })),
  ])

  const currentPlan = getPlanDefinition(planUsage.plan)
  const limit = formatActiveItemLimit(planUsage.plan)
  const usagePercent = Number.isFinite(planUsage.activeLimit)
    ? Math.min(
        100,
        Math.round((planUsage.activeItems / planUsage.activeLimit) * 100)
      )
    : 0
  const transactions = history.transactions

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Vendor workspace"
        title="Subscription"
        description="Your plan controls how many active menu items you can publish."
        actions={<PlanBadge plan={planUsage.plan} />}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {planUsage.plan === "premium" ? (
              <Crown className="size-4" aria-hidden="true" />
            ) : (
              <Sparkles className="size-4" aria-hidden="true" />
            )}
            Current plan: {currentPlan.name}
          </CardTitle>
          <CardDescription>{currentPlan.tagline}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg border bg-muted/20 p-3">
              <p className="text-xs text-muted-foreground">Active items</p>
              <p className="mt-1 text-xl font-semibold tabular-nums">
                {planUsage.activeItems}
              </p>
            </div>
            <div className="rounded-lg border bg-muted/20 p-3">
              <p className="text-xs text-muted-foreground">Plan limit</p>
              <p className="mt-1 text-xl font-semibold tabular-nums">{limit}</p>
            </div>
            <div className="rounded-lg border bg-muted/20 p-3">
              <p className="text-xs text-muted-foreground">Remaining</p>
              <p className="mt-1 text-xl font-semibold tabular-nums">
                {Number.isFinite(planUsage.remaining)
                  ? planUsage.remaining
                  : "Unlimited"}
              </p>
            </div>
          </div>

          {Number.isFinite(planUsage.activeLimit) ? (
            <div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Plan usage</span>
                <span>{usagePercent}%</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className={cn(
                    "h-full rounded-full transition-all",
                    usagePercent >= 100
                      ? "bg-destructive"
                      : usagePercent >= 80
                        ? "bg-amber-500"
                        : "bg-emerald-500"
                  )}
                  style={{ width: `${usagePercent}%` }}
                />
              </div>
            </div>
          ) : null}

          <p className="text-xs text-muted-foreground">
            Plan limits are enforced on the server when you submit a menu item
            and when an admin approves one.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const isCurrent = plan.id === planUsage.plan

          return (
            <Card
              key={plan.id}
              className={cn(
                plan.highlight && "ring-2 ring-orange-500/40",
                isCurrent && "bg-muted/20"
              )}
            >
              <CardHeader>
                <div className="flex items-center justify-between gap-3">
                  <CardTitle className="flex items-center gap-2">
                    {plan.id === "premium" ? (
                      <Crown className="size-4" aria-hidden="true" />
                    ) : (
                      <Sparkles className="size-4" aria-hidden="true" />
                    )}
                    {plan.name}
                  </CardTitle>
                  {isCurrent ? <PlanBadge plan={plan.id} /> : null}
                </div>
                <CardDescription>{plan.tagline}</CardDescription>
                <p className="pt-2 text-2xl font-semibold">{plan.price}</p>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                      {feature}
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                {isCurrent ? (
                  <Button variant="outline" className="w-full" disabled>
                    Current plan
                  </Button>
                ) : plan.id === "premium" ? (
                  <UpgradeToPremiumButton
                    amount={usage.amount}
                    currency={usage.currency}
                    premiumDays={usage.premiumDays}
                    configured={usage.configured}
                  />
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Premium includes every Free feature.
                  </p>
                )}
              </CardFooter>
            </Card>
          )
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payment history</CardTitle>
          <CardDescription>
            Every Stripe payment you have made for PizzaHub Premium. These
            records are written by Stripe webhooks and cannot be edited.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No payments yet. Your first upgrade will show up here.
            </p>
          ) : (
            <ul className="divide-y divide-border/60">
              {transactions.map((transaction) => (
                <li
                  key={transaction.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium">
                      {formatMinorUnits(
                        transaction.amount,
                        transaction.currency
                      )}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {formatDate(transaction.createdAt)} ·{" "}
                      <span className="font-mono">
                        {transaction.stripeSessionId.slice(0, 24)}…
                      </span>
                    </p>
                  </div>

                  <Badge
                    variant="outline"
                    className={cn(
                      "font-medium",
                      TRANSACTION_STATUS_META[transaction.status].className
                    )}
                  >
                    {TRANSACTION_STATUS_META[transaction.status].label}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        Payments are processed by Stripe. Your plan is upgraded only after
        Stripe signs a payment confirmation to our server — returning from the
        payment page alone never changes your plan.
      </p>
    </div>
  )
}
