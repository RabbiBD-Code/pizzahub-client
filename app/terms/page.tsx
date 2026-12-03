import type { Metadata } from "next"

import {
  InfoPage,
  InfoSection,
  infoMetadata,
} from "@/components/shared/info-page"

export const metadata: Metadata = infoMetadata(
  "Terms & conditions",
  "The terms that apply when you use PizzaHub as a customer, vendor or administrator."
)

const updated = "3 December 2026"

export default function TermsPage() {
  return (
    <InfoPage
      eyebrow="Legal"
      title="Terms & conditions"
      description={`Last updated ${updated}. Using PizzaHub means accepting these terms.`}
    >
      <InfoSection title="1. About this service">
        <p>
          PizzaHub is a platform that lists menus from independent kitchens,
          accepts customer orders and passes them to the kitchen. PizzaHub is
          not itself a restaurant and does not prepare food.
        </p>
      </InfoSection>

      <InfoSection title="2. Accounts">
        <p>
          You must provide accurate information when signing up and keep your
          password private. You are responsible for everything that happens
          under your account.
        </p>
        <p>
          Roles — customer, vendor and administrator — decide what each account
          can do. You choose customer or vendor at sign-up; role, account status
          and subscription plan are managed by PizzaHub and cannot be changed
          from your profile.
        </p>
        <p>
          We may suspend an account that breaches these terms, posts misleading
          menu information or is used for fraudulent activity.
        </p>
      </InfoSection>

      <InfoSection title="3. Orders">
        <p>
          Placing an order is an offer to the kitchen. The vendor accepts or
          rejects it; a rejected or cancelled order is never charged through the
          platform.
        </p>
        <p>
          Prices, availability and delivery areas are set by each vendor and can
          change without notice. You are responsible for checking the delivery
          address and date before submitting.
        </p>
      </InfoSection>

      <InfoSection title="4. Menu content">
        <p>
          Vendors are responsible for the accuracy of their item names,
          descriptions, prices, photos and allergen information. Every item is
          reviewed by a PizzaHub administrator before it appears publicly, but
          we do not guarantee nutritional or allergen accuracy.
        </p>
      </InfoSection>

      <InfoSection title="5. Payments and subscriptions">
        <p>
          Premium upgrades are one-off payments for a fixed 30-day period
          processed by Stripe. There is no automatic renewal: when the period
          ends, the account returns to the free plan and its active item limit
          applies again.
        </p>
        <p>
          A plan is only activated when Stripe sends a signed payment
          confirmation to our server. Abandoned or reversed payments do not
          grant a plan.
        </p>
      </InfoSection>

      <InfoSection title="6. Acceptable use">
        <p>You agree not to:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Use PizzaHub for unlawful, harassing or deceptive content.</li>
          <li>Attempt to bypass role checks or access another account.</li>
          <li>Interfere with the service, including automated scraping.</li>
          <li>Upload malware or infringe someone else&apos;s copyright.</li>
        </ul>
      </InfoSection>

      <InfoSection title="7. Liability">
        <p>
          The service is provided &quot;as is&quot;. To the extent permitted by
          law, PizzaHub is not liable for indirect or consequential losses, or
          for disputes between a customer and a kitchen regarding a specific
          order.
        </p>
      </InfoSection>

      <InfoSection title="8. Changes and contact">
        <p>
          We may update these terms; the date at the top shows when they last
          changed. Continued use after a change means you accept the new terms.
        </p>
        <p>
          Questions:{" "}
          <a
            href="mailto:support@pizzahub.com"
            className="font-medium text-orange-600 hover:underline dark:text-orange-400"
          >
            support@pizzahub.com
          </a>
          .
        </p>
      </InfoSection>
    </InfoPage>
  )
}
