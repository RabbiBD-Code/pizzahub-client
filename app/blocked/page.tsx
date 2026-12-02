import Link from "next/link"
import { redirect } from "next/navigation"
import { ShieldBan } from "lucide-react"

import { BlockedSignOutButton } from "@/components/shared/blocked-sign-out-button"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { getDashboardUser } from "@/lib/auth-guard"
import { dashboardHref } from "@/lib/roles"
import { cn } from "@/lib/utils"

export default async function BlockedPage() {
  const user = await getDashboardUser()

  // Only blocked accounts belong here; everyone else goes to their workspace.
  if (!user) redirect("/signin")
  if (!user.isBlocked) redirect(dashboardHref(user.role))

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <Card className="w-full max-w-lg text-center">
        <CardHeader>
          <span className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <ShieldBan className="size-6" aria-hidden="true" />
          </span>
          <CardTitle>Your account is blocked</CardTitle>
          <CardDescription>
            PizzaHub has temporarily disabled this account. You cannot access
            dashboards or perform protected actions until an administrator
            unblocks it.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Signed in as <strong className="text-foreground">{user.email}</strong>.
            If you think this is a mistake, contact PizzaHub support.
          </p>
          <div className="flex flex-col justify-center gap-2 sm:flex-row">
            <Link
              href="/"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              Back to home
            </Link>
            <BlockedSignOutButton />
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
