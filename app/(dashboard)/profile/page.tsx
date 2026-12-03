import Link from "next/link"
import { redirect } from "next/navigation"
import { CreditCard, ShieldCheck, UserRound } from "lucide-react"

import { ProfileForm } from "@/components/dashboard/profile/profile-form"
import { DashboardPageHeader } from "@/components/dashboard/shared/page-header"
import { PlanBadge } from "@/components/dashboard/shared/status-badge"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { getProfile } from "@/lib/users-queries"
import { roleLabel } from "@/lib/roles"

export default async function ProfilePage() {
  // One read serves as the session check too: the API answers with the
  // caller's own row, or 401 when there is no valid session.
  const profile = await getProfile()

  if (!profile) redirect("/signin")
  if (profile.isBlocked) redirect("/blocked")

  if (!profile) {
    return (
      <div className="space-y-6">
        <DashboardPageHeader
          eyebrow="Account"
          title="Profile settings"
          description="Your PizzaHub account details."
        />
        <Card className="max-w-2xl">
          <CardContent className="pt-6 text-sm text-muted-foreground">
            We couldn&apos;t load your profile right now. Refresh the page to
            try again.
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Account"
        title="Profile settings"
        description="Update your name, contact details and photo."
        actions={
          profile.role === "vendor" ? (
            <Link
              href="/vendor/subscription"
              className={buttonVariants({ variant: "outline" })}
            >
              <CreditCard aria-hidden="true" />
              Subscription
            </Link>
          ) : undefined
        }
      />

      <ProfileForm profile={profile} />

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <ShieldCheck className="size-4" aria-hidden="true" />
            Account details
          </CardTitle>
          <CardDescription>
            Read-only values kept by PizzaHub administrators.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="flex items-center justify-between gap-4 border-b pb-3">
            <span className="text-muted-foreground">Role</span>
            <span className="flex items-center gap-1.5 font-medium">
              <UserRound className="size-3.5" aria-hidden="true" />
              {roleLabel(profile.role)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 border-b pb-3">
            <span className="text-muted-foreground">Email verified</span>
            <span className="font-medium">
              {profile.emailVerified ? "Yes" : "Not yet"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Subscription plan</span>
            <PlanBadge plan={profile.plan} />
          </div>
        </CardContent>
      </Card>

      <p className="max-w-2xl text-xs text-muted-foreground">
        Role, account status and subscription plan are managed by PizzaHub
        administrators and cannot be edited from this page.
        {profile.plan === "premium"
          ? " Premium fees are billed separately from this dashboard."
          : ""}
      </p>
    </div>
  )
}
