"use client"

import { CreditCard, Mail, ShieldCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export function UpgradeToPremiumButton() {
  return (
    <Dialog>
      <DialogTrigger render={<Button className="w-full" />}>
        <CreditCard aria-hidden="true" />
        Upgrade to Premium
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Premium upgrades are handled by our team</DialogTitle>
          <DialogDescription>
            PizzaHub does not have an online payment integration connected yet,
            so we will not pretend a payment succeeded or change your plan
            automatically.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-lg border bg-muted/30 p-3 text-sm text-muted-foreground">
          <p className="flex items-start gap-2">
            <ShieldCheck
              className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            Your plan only changes after an administrator confirms the upgrade
            in the database.
          </p>
        </div>

        <DialogFooter>
          <a
            href="mailto:support@pizzahub.example?subject=Premium%20plan%20upgrade"
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-primary px-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/80"
          >
            <Mail aria-hidden="true" />
            Contact support
          </a>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
