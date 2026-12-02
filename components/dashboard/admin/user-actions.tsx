"use client"

import { BadgeCheck, ShieldBan, ShieldCheck, UserRound } from "lucide-react"

import { setUserBlockedAction } from "@/app/(dashboard)/admin/users/actions"
import { ConfirmDialog } from "@/components/dashboard/shared/confirm-dialog"
import { PlanBadge } from "@/components/dashboard/shared/status-badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { formatOrderDate } from "@/lib/orders"
import type { AdminUser } from "@/lib/users-queries"
import { roleLabel } from "@/lib/roles"

export function UserRowActions({
  user,
  isSelf,
}: {
  user: AdminUser
  isSelf: boolean
}) {
  const protectedAccount = isSelf || user.role === "admin"

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Dialog>
        <DialogTrigger render={<Button variant="outline" size="sm" />}>
          View
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>User details</DialogTitle>
            <DialogDescription>
              Account information stored by Better Auth.
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center gap-3">
            <Avatar size="lg">
              {user.image ? (
                <AvatarImage src={user.image} alt={user.name || "User"} />
              ) : null}
              <AvatarFallback>
                {user.name?.slice(0, 1).toUpperCase() || (
                  <UserRound className="size-4" />
                )}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate font-semibold">{user.name || "Unnamed"}</p>
              <p className="truncate text-sm text-muted-foreground">
                {user.email}
              </p>
            </div>
          </div>

          <dl className="grid gap-3 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted-foreground">Role</dt>
              <dd>
                <Badge variant="secondary" className="capitalize">
                  {roleLabel(user.role)}
                </Badge>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted-foreground">Plan</dt>
              <dd>
                <PlanBadge plan={user.plan} />
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted-foreground">Status</dt>
              <dd>
                {user.isBlocked ? (
                  <Badge variant="destructive">Blocked</Badge>
                ) : (
                  <Badge variant="outline" className="text-emerald-600 dark:text-emerald-400">
                    Active
                  </Badge>
                )}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted-foreground">Email verified</dt>
              <dd className="flex items-center gap-1 text-xs">
                {user.emailVerified ? (
                  <>
                    <BadgeCheck className="size-3.5" aria-hidden="true" />
                    Verified
                  </>
                ) : (
                  "Not verified"
                )}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted-foreground">Joined</dt>
              <dd className="text-xs">{formatOrderDate(user.createdAt)}</dd>
            </div>
          </dl>
        </DialogContent>
      </Dialog>

      {protectedAccount ? (
        <Button variant="outline" size="sm" disabled title="Protected account">
          <ShieldCheck aria-hidden="true" />
          {isSelf ? "You" : "Protected"}
        </Button>
      ) : user.isBlocked ? (
        <ConfirmDialog
          trigger={
            <Button variant="outline" size="sm">
              <ShieldCheck aria-hidden="true" />
              Unblock
            </Button>
          }
          title={`Unblock ${user.name || "this user"}?`}
          description="They will be able to sign in and use PizzaHub features again."
          confirmLabel="Unblock user"
          onConfirm={() => setUserBlockedAction(user.id, false)}
        />
      ) : (
        <ConfirmDialog
          trigger={
            <Button variant="destructive" size="sm">
              <ShieldBan aria-hidden="true" />
              Block
            </Button>
          }
          title={`Block ${user.name || "this user"}?`}
          description="They will be signed out of protected features and cannot perform actions until unblocked."
          confirmLabel="Block user"
          destructive
          onConfirm={() => setUserBlockedAction(user.id, true)}
        />
      )}
    </div>
  )
}
