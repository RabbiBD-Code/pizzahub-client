import { Check, Crown, Sparkles } from "lucide-react"

import { DashboardPageHeader } from "@/components/dashboard/shared/page-header"
import { PlanBadge } from "@/components/dashboard/shared/status-badge"
import { UpgradeToPremiumButton } from "@/components/dashboard/vendor/upgrade-button"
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
import { getVendorPlanUsage } from "@/lib/plan-limits"
import {
  formatActiveItemLimit,
  getPlanDefinition,
  SUBSCRIPTION_PLANS,
} from "@/lib/subscription"
import { cn } from "@/lib/utils"

export default async function VendorSubscriptionPage() {
  const user = await requireRole("vendor")
  const planUsage = await getVendorPlanUsage(user.id)
  const currentPlan = getPlanDefinition(planUsage.plan)
  const limit = formatActiveItemLimit(planUsage.plan)
  const usagePercent = Number.isFinite(planUsage.activeLimit)
    ? Math.min(100, Math.round((planUsage.activeItems / planUsage.activeLimit) * 100))
    : 0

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
                  <UpgradeToPremiumButton />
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

      <p className="text-xs text-muted-foreground">
        Payment integration is intentionally not connected yet. No payment is
        simulated and no plan is upgraded automatically.
      </p>
    </div>
  )
}
