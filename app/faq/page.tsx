import type { Metadata } from "next"
import Link from "next/link"

import {
  InfoPage,
  InfoSection,
  infoMetadata,
} from "@/components/shared/info-page"

export const metadata: Metadata = infoMetadata(
  "FAQs",
  "Answers to the questions PizzaHub customers and vendors ask most."
)

const groups = [
  {
    title: "Ordering",
    questions: [
      {
        q: "How do I place an order?",
        a: "Open any item from the menu, choose a delivery date and address, and press Place order. You need to be signed in with a customer account.",
      },
      {
        q: "Can I change or cancel an order?",
        a: "You can cancel while the order is still pending. Once a vendor accepts it, contact support and we will pass the message to the kitchen.",
      },
      {
        q: "Why is an item missing from the menu?",
        a: "Only items that are approved and switched on appear publicly. Vendors can also unpublish an item at any time without deleting it.",
      },
      {
        q: "How do I leave a review?",
        a: "Open the item page and use the review form. Your rating updates the item's average for everyone.",
      },
    ],
  },
  {
    title: "Vendors",
    questions: [
      {
        q: "How do my orders reach me?",
        a: "New orders show up in your order inbox with a banner on your dashboard. Accept or reject each one — the customer sees the change on their status timeline.",
      },
      {
        q: "What can I edit on my menu?",
        a: "Name, category, price, description, location, image and whether the item is visible. Approval status and featured placement are decided by an administrator.",
      },
      {
        q: "Why can't I switch an item back on?",
        a: "The free plan allows a limited number of active items. Upgrade to Premium for unlimited active items.",
      },
      {
        q: "When does my Premium plan start?",
        a: "Only after Stripe sends a signed payment confirmation to our server. Returning from the checkout page alone never changes your plan.",
      },
    ],
  },
  {
    title: "Account",
    questions: [
      {
        q: "Which account types exist?",
        a: "Customer, vendor and administrator. You pick customer or vendor when you sign up; roles are enforced on every protected API, never trusted from the browser.",
      },
      {
        q: "Can I change my email or role?",
        a: "Your name, photo and contact details are editable on the profile page. Email, role, account status and plan are managed by PizzaHub administrators.",
      },
      {
        q: "Can I sign in with Google?",
        a: "Yes. Use the Continue with Google button on the sign-in page.",
      },
      {
        q: "My account is blocked. What now?",
        a: "Blocked accounts cannot sign in to a workspace. Email support@pizzahub.com with your account email and we will review it.",
      },
    ],
  },
]

function Question({ q, a }: { q: string; a: string }) {
  return (
    <details className="group rounded-xl border border-border/70 bg-muted/30 px-4 py-3 open:bg-orange-500/5">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-foreground">
        {q}
        <span
          aria-hidden="true"
          className="shrink-0 text-lg leading-none text-muted-foreground transition-transform group-open:rotate-45"
        >
          +
        </span>
      </summary>
      <p className="mt-2.5 text-sm leading-7 text-muted-foreground">{a}</p>
    </details>
  )
}

export default function FaqPage() {
  return (
    <InfoPage
      eyebrow="Help"
      title="Frequently asked questions"
      description="Quick answers about ordering, running a kitchen on PizzaHub, and your account."
    >
      {groups.map((group) => (
        <InfoSection key={group.title} title={group.title}>
          <div className="space-y-3">
            {group.questions.map((item) => (
              <Question key={item.q} q={item.q} a={item.a} />
            ))}
          </div>
        </InfoSection>
      ))}

      <InfoSection title="Still stuck?">
        <p>
          Read the{" "}
          <Link
            href="/help"
            className="font-medium text-orange-600 hover:underline dark:text-orange-400"
          >
            help center
          </Link>{" "}
          for step-by-step guides, or{" "}
          <Link
            href="/contact"
            className="font-medium text-orange-600 hover:underline dark:text-orange-400"
          >
            contact us
          </Link>{" "}
          and we will get back to you.
        </p>
      </InfoSection>
    </InfoPage>
  )
}
