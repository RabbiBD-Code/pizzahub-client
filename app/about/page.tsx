import type { Metadata } from "next"
import Link from "next/link"
import { Leaf, ShieldCheck, Store, Timer } from "lucide-react"

import {
  InfoPage,
  InfoSection,
  infoMetadata,
} from "@/components/shared/info-page"

export const metadata: Metadata = infoMetadata(
  "About us",
  "PizzaHub connects local pizza kitchens with hungry customers across Dhaka."
)

const values = [
  {
    icon: Timer,
    title: "Fresh and fast",
    body: "Every order is fired when you ask for it, not before. Kitchens start cooking the moment a vendor accepts your order.",
  },
  {
    icon: Store,
    title: "Local kitchens first",
    body: "Vendors are independent restaurants in your area. You see who is cooking, where they are, and what they charge.",
  },
  {
    icon: Leaf,
    title: "Honest menus",
    body: "Every item on the public menu is reviewed by a PizzaHub administrator before customers can see it.",
  },
  {
    icon: ShieldCheck,
    title: "Payments you can verify",
    body: "Premium upgrades go through Stripe. A plan only activates when Stripe confirms the payment to our server.",
  },
]

export default function AboutPage() {
  return (
    <InfoPage
      eyebrow="About PizzaHub"
      title="Wood-fired pizza from kitchens near you"
      description="PizzaHub is a pizza ordering and delivery platform that connects local kitchens with customers — and gives the people running those kitchens a proper workspace to sell in."
    >
      <InfoSection title="What we do">
        <p>
          Customers browse one shared menu, filter it by category, location and
          price, and place an order with a delivery date and address. Vendors
          accept or reject each order from their own inbox, publish menu items
          for review, and track how their plan limits their active items.
        </p>
        <p>
          Administrators review every submitted menu item, manage user accounts
          and read the full Stripe transaction history.
        </p>
      </InfoSection>

      <InfoSection title="How an order flows">
        <ol className="space-y-3">
          {[
            "You pick an item on the public menu and submit the order form.",
            "The vendor sees it in their inbox and accepts or rejects it.",
            "You follow the status timeline in your order details.",
            "The kitchen prepares it for the delivery date you chose.",
          ].map((step, index) => (
            <li key={step} className="flex gap-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-orange-600 text-xs font-bold text-white">
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </InfoSection>

      <InfoSection title="What we believe">
        <div className="grid gap-4 sm:grid-cols-2">
          {values.map((value) => (
            <div
              key={value.title}
              className="rounded-xl border border-border/70 bg-muted/30 p-4"
            >
              <value.icon
                className="size-5 text-orange-600 dark:text-orange-400"
                aria-hidden="true"
              />
              <p className="mt-2.5 text-sm font-semibold text-foreground">
                {value.title}
              </p>
              <p className="mt-1 text-sm leading-6">{value.body}</p>
            </div>
          ))}
        </div>
      </InfoSection>

      <InfoSection title="Run a kitchen?">
        <p>
          Create a vendor account, publish your menu and start taking orders.
          The free plan covers a handful of active items; Premium removes the
          limit and adds featured placement.
        </p>
        <p>
          <Link
            href="/signup"
            className="font-medium text-orange-600 hover:underline dark:text-orange-400"
          >
            Create a vendor account →
          </Link>
        </p>
      </InfoSection>
    </InfoPage>
  )
}
