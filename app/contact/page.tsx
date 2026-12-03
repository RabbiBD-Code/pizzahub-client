import type { Metadata } from "next"
import Link from "next/link"
import { Clock, Mail, MapPin, Phone } from "lucide-react"

import { ContactForm } from "@/components/shared/contact-form"
import {
  InfoPage,
  InfoSection,
  infoMetadata,
} from "@/components/shared/info-page"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export const metadata: Metadata = infoMetadata(
  "Contact us",
  "Reach the PizzaHub support team by phone, email or post."
)

const channels = [
  {
    icon: Phone,
    label: "Phone",
    value: "+880 1700-000000",
    href: "tel:+8801700000000",
    note: "Daily, 10 AM – 11 PM",
  },
  {
    icon: Mail,
    label: "Email",
    value: "support@pizzahub.com",
    href: "mailto:support@pizzahub.com",
    note: "Replies within one business day",
  },
  {
    icon: MapPin,
    label: "Office",
    value: "Dhanmondi, Dhaka",
    href: undefined,
    note: "Visits by appointment",
  },
  {
    icon: Clock,
    label: "Open",
    value: "10 AM – 11 PM",
    href: undefined,
    note: "Every day including holidays",
  },
]

export default function ContactPage() {
  return (
    <InfoPage
      eyebrow="Contact"
      title="Talk to the PizzaHub team"
      description="Questions about an order, your vendor account or a payment? Pick whichever channel suits you — we answer every message."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {channels.map((channel) => {
          const body = (
            <>
              <span className="flex size-9 items-center justify-center rounded-lg bg-orange-500/10 text-orange-600 dark:text-orange-400">
                <channel.icon className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  {channel.label}
                </span>
                <span className="block truncate text-sm font-semibold text-foreground">
                  {channel.value}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {channel.note}
                </span>
              </span>
            </>
          )

          return channel.href ? (
            <a
              key={channel.label}
              href={channel.href}
              className="flex items-center gap-3 rounded-xl border border-border/70 bg-muted/30 p-4 transition-colors hover:border-orange-500/40 hover:bg-orange-500/5"
            >
              {body}
            </a>
          ) : (
            <div
              key={channel.label}
              className="flex items-center gap-3 rounded-xl border border-border/70 bg-muted/30 p-4"
            >
              {body}
            </div>
          )
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Send a message</CardTitle>
          <CardDescription>
            This opens your own email app with the message already filled in, so
            nothing is sent without you pressing send.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ContactForm />
        </CardContent>
      </Card>

      <InfoSection title="Order issues">
        <p>
          For anything about a specific order, include the order number from
          your{" "}
          <Link
            href="/customer/orders"
            className="font-medium text-orange-600 hover:underline dark:text-orange-400"
          >
            order history
          </Link>{" "}
          — it lets the kitchen find your request immediately.
        </p>
      </InfoSection>
    </InfoPage>
  )
}
