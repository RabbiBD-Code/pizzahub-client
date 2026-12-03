import type { Metadata } from "next"
import Link from "next/link"
import {
  CircleCheck,
  CreditCard,
  ShieldCheck,
  Store,
  UserRound,
} from "lucide-react"

import {
  InfoPage,
  InfoSection,
  infoMetadata,
} from "@/components/shared/info-page"

export const metadata: Metadata = infoMetadata(
  "Help center",
  "Step-by-step guides for ordering, selling and managing your PizzaHub account."
)

const guides = [
  {
    icon: UserRound,
    title: "Getting started as a customer",
    steps: [
      "Create a customer account from the sign-up page.",
      "Browse the menu and filter by category or location.",
      "Open an item, pick a delivery date and place your order.",
      "Follow the status timeline in My Orders.",
    ],
  },
  {
    icon: Store,
    title: "Getting started as a vendor",
    steps: [
      "Sign up and choose Vendor as your account type.",
      "Add your first menu item with a photo, price and location.",
      "Wait for an administrator to approve it.",
      "Accept or reject incoming orders from your order inbox.",
    ],
  },
  {
    icon: CreditCard,
    title: "Upgrading to Premium",
    steps: [
      "Open Subscription in your vendor workspace.",
      "Press Upgrade to Premium and review the price.",
      "Complete the payment on Stripe's hosted checkout.",
      "Wait for the confirmation — your plan activates automatically.",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Keeping your account safe",
    steps: [
      "Use a password of at least eight characters.",
      "Never share your sign-in details with a vendor.",
      "Report anything suspicious to support@pizzahub.com.",
      "Role, status and plan are enforced server-side — you cannot change them yourself.",
    ],
  },
]

export default function HelpPage() {
  return (
    <InfoPage
      eyebrow="Help center"
      title="How to use PizzaHub"
      description="Short, practical guides for the three things people come here to do."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {guides.map((guide) => (
          <div
            key={guide.title}
            className="rounded-xl border border-border/70 bg-muted/30 p-5"
          >
            <span className="flex size-9 items-center justify-center rounded-lg bg-orange-500/10 text-orange-600 dark:text-orange-400">
              <guide.icon className="size-4" aria-hidden="true" />
            </span>
            <h2 className="mt-3 text-base font-bold tracking-tight">
              {guide.title}
            </h2>
            <ol className="mt-3 space-y-2">
              {guide.steps.map((step, index) => (
                <li key={step} className="flex gap-2.5 text-sm leading-6">
                  <CircleCheck
                    className="mt-1 size-3.5 shrink-0 text-emerald-500"
                    aria-hidden="true"
                  />
                  <span>
                    <span className="sr-only">Step {index + 1}: </span>
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>

      <InfoSection title="Troubleshooting">
        <p>
          <strong className="text-foreground">
            A page says my session expired.
          </strong>{" "}
          Sign in again — sessions last seven days, and blocked accounts cannot
          continue.
        </p>
        <p>
          <strong className="text-foreground">An order will not submit.</strong>{" "}
          Make sure the delivery date is today or later and the address is at
          least five characters long.
        </p>
        <p>
          <strong className="text-foreground">My image will not upload.</strong>{" "}
          Use a JPEG, PNG, WebP or GIF under the size limit, and check that the
          server has its image hosting key configured.
        </p>
      </InfoSection>

      <InfoSection title="More help">
        <p>
          Browse the{" "}
          <Link
            href="/faq"
            className="font-medium text-orange-600 hover:underline dark:text-orange-400"
          >
            FAQs
          </Link>{" "}
          or{" "}
          <Link
            href="/contact"
            className="font-medium text-orange-600 hover:underline dark:text-orange-400"
          >
            contact the team
          </Link>{" "}
          directly.
        </p>
      </InfoSection>
    </InfoPage>
  )
}
