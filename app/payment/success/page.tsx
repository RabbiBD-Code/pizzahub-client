import Link from "next/link"
import type { ReactNode } from "react"
import { CircleCheck, Clock, Home, RefreshCw, ShieldCheck } from "lucide-react"

import { AutoRefresh } from "@/components/payment/auto-refresh"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { formatMinorUnits } from "@/lib/money"
import { getCheckoutStatusOrNull } from "@/lib/payment-queries"
import { cn } from "@/lib/utils"

type PaymentSuccessPageProps = {
  searchParams: Promise<{ session_id?: string | string[] }>
}

function firstValue(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value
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

/**
 * Stripe return URL. This page never grants anything — it only reports what
 * the server knows, and keeps re-asking until the webhook has been processed.
 */
export default async function PaymentSuccessPage({
  searchParams,
}: PaymentSuccessPageProps) {
  const params = await searchParams
  const sessionId = firstValue(params.session_id)?.trim()

  if (!sessionId) {
    return (
      <ResultShell
        tone="muted"
        icon={<Clock className="size-8" aria-hidden="true" />}
        title="No payment reference"
        description="We couldn't find a payment session on this link. If you completed a payment, it will still be recorded."
        primaryHref="/vendor/subscription"
        primaryLabel="Back to subscription"
      />
    )
  }

  // The session lookup needs a signed-in vendor; a signed-out visitor (or an
  // unreachable API) just gets the "couldn't verify" state below.
  const status = await getCheckoutStatusOrNull(sessionId).catch(() => null)

  if (!status) {
    return (
      <ResultShell
        tone="muted"
        icon={<Clock className="size-8" aria-hidden="true" />}
        title="We couldn't verify that payment"
        description="The payment session may belong to another account, or Stripe could not be reached. Your plan has not changed."
        primaryHref="/vendor/subscription"
        primaryLabel="Back to subscription"
      />
    )
  }

  const record = status.record
  const succeeded = record?.status === "succeeded"

  if (succeeded) {
    return (
      <ResultShell
        tone="success"
        icon={<CircleCheck className="size-8" aria-hidden="true" />}
        title="Payment received — Premium is active"
        description={`Thanks! ${formatMinorUnits(record?.amount ?? status.amount ?? 0, status.currency)} was paid on ${formatDate(record?.createdAt ?? null)} and your Premium plan has been activated.`}
        primaryHref="/vendor/dashboard"
        primaryLabel="Go to dashboard"
        badge={
          <Badge
            variant="outline"
            className="border-emerald-500/30 text-emerald-700 dark:text-emerald-400"
          >
            Premium activated
          </Badge>
        }
        note="Your plan was activated by a signed Stripe confirmation, not by returning to this page."
      />
    )
  }

  // Payment made, webhook not processed yet — keep asking.
  return (
    <>
      <AutoRefresh />
      <ResultShell
        tone="pending"
        icon={<Clock className="size-8" aria-hidden="true" />}
        title="Payment received, activating your plan"
        description={
          record?.status === "pending"
            ? "Stripe has recorded your payment and we are waiting for the final confirmation. This page refreshes on its own."
            : "We are waiting for Stripe to confirm this payment. This page refreshes on its own — please keep it open for a moment."
        }
        primaryHref="/vendor/subscription"
        primaryLabel="Check my plan"
        badge={
          <Badge
            variant="outline"
            className="border-amber-500/30 text-amber-700 dark:text-amber-400"
          >
            {formatMinorUnits(status.amount ?? 0, status.currency)} ·{" "}
            {status.status}
          </Badge>
        }
        note="Premium only activates once Stripe signs the confirmation to our server."
        secondary={
          <span
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "pointer-events-none"
            )}
          >
            <RefreshCw className="animate-spin" aria-hidden="true" />
            Waiting for confirmation…
          </span>
        }
      />
    </>
  )
}

function ResultShell({
  tone,
  icon,
  title,
  description,
  primaryHref,
  primaryLabel,
  badge,
  note,
  secondary,
}: {
  tone: "success" | "pending" | "muted"
  icon: ReactNode
  title: string
  description: string
  primaryHref: string
  primaryLabel: string
  badge?: ReactNode
  note?: string
  secondary?: ReactNode
}) {
  const toneClass =
    tone === "success"
      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
      : tone === "pending"
        ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
        : "bg-muted text-muted-foreground"

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="flex w-full max-w-lg flex-col items-center rounded-3xl border border-border/70 bg-card p-8 text-center shadow-sm">
        <span
          className={cn(
            "flex size-16 items-center justify-center rounded-3xl",
            toneClass
          )}
        >
          {icon}
        </span>

        <h1 className="mt-6 text-2xl font-black tracking-tight text-balance">
          {title}
        </h1>

        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          {description}
        </p>

        {badge ? <div className="mt-4">{badge}</div> : null}

        {note ? (
          <p className="mt-5 flex items-start gap-2 rounded-lg border border-border/70 bg-muted/40 p-3 text-left text-xs text-muted-foreground">
            <ShieldCheck
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            {note}
          </p>
        ) : null}

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href={primaryHref} className={buttonVariants()}>
            {primaryLabel}
          </Link>
          {secondary}
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            <Home aria-hidden="true" />
            Home
          </Link>
        </div>
      </div>
    </main>
  )
}
