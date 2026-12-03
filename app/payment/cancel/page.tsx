import Link from "next/link"
import { CircleX, CreditCard, Home } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

/** Stripe cancel URL — the customer backed out. Nothing was charged. */
export default function PaymentCancelPage() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="flex w-full max-w-lg flex-col items-center rounded-3xl border border-border/70 bg-card p-8 text-center shadow-sm">
        <span className="flex size-16 items-center justify-center rounded-3xl bg-red-500/10 text-red-600 dark:text-red-400">
          <CircleX className="size-8" aria-hidden="true" />
        </span>

        <h1 className="mt-6 text-2xl font-black tracking-tight text-balance">
          Payment not completed
        </h1>

        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          You left the checkout page before finishing, so no money was taken and
          your plan has not changed. You can try again whenever you are ready.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/vendor/subscription" className={buttonVariants()}>
            <CreditCard aria-hidden="true" />
            Back to plans
          </Link>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            <Home aria-hidden="true" />
            Home
          </Link>
        </div>
      </div>
    </main>
  )
}
