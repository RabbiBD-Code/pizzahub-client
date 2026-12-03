"use client"

import { useState, useTransition } from "react"
import { CreditCard, Loader2, ShieldCheck, Sparkles } from "lucide-react"
import { toast } from "sonner"

import { startCheckoutAction } from "@/app/(dashboard)/vendor/payment/actions"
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
import { formatMinorUnits } from "@/lib/money"

/**
 * Opens Stripe Checkout for the 30-day Premium plan.
 *
 * The button only redirects; the plan itself is granted later, by the signed
 * Stripe webhook, so a cancelled or abandoned payment never changes anything.
 */
export function UpgradeToPremiumButton({
  amount,
  currency,
  premiumDays,
  configured,
}: {
  amount: number
  currency: string
  premiumDays: number
  configured: boolean
}) {
  const [open, setOpen] = useState(false)
  const [pending, startTransition] = useTransition()

  function handleCheckout() {
    startTransition(async () => {
      const result = await startCheckoutAction()

      if (!result.ok || !result.url) {
        toast.error(result.message)
        return
      }

      toast.info("Opening secure checkout…")
      window.location.href = result.url
    })
  }

  if (!configured) {
    return (
      <div className="w-full space-y-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-center">
        <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
          Payments are not configured yet
        </p>
        <p className="text-xs text-muted-foreground">
          Add <code className="font-mono">STRIPE_SECRET_KEY</code> to the server
          environment to enable online upgrades.
        </p>
      </div>
    )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button className="w-full" />}>
        <CreditCard aria-hidden="true" />
        Upgrade to Premium
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="size-4 text-orange-500" aria-hidden="true" />
            PizzaHub Premium
          </DialogTitle>
          <DialogDescription>
            {premiumDays} days of unlimited active menu items, the Premium badge
            and featured placement.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-xl border border-border/70 bg-muted/30 p-4">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            One-time payment
          </p>
          <p className="mt-1 text-3xl font-black">
            {formatMinorUnits(amount, currency)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            for {premiumDays} days · no auto-renewal
          </p>
        </div>

        <div className="flex items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-800 dark:text-emerald-300">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            Payment is handled by Stripe. Your plan activates only after Stripe
            confirms the payment to our server — we never upgrade a plan from
            the browser.
          </p>
        </div>

        <DialogFooter>
          <Button
            onClick={handleCheckout}
            disabled={pending}
            className="w-full sm:w-auto"
          >
            {pending ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <CreditCard aria-hidden="true" />
            )}
            {pending ? "Starting checkout…" : "Pay with Stripe"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
