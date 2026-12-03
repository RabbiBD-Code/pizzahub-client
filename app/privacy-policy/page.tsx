import type { Metadata } from "next"
import Link from "next/link"

import {
  InfoPage,
  InfoSection,
  infoMetadata,
} from "@/components/shared/info-page"

export const metadata: Metadata = infoMetadata(
  "Privacy policy",
  "What personal data PizzaHub collects, why it is collected, and the choices you have."
)

const updated = "3 December 2026"

export default function PrivacyPolicyPage() {
  return (
    <InfoPage
      eyebrow="Legal"
      title="Privacy policy"
      description={`Last updated ${updated}. This page explains exactly what we store and why.`}
    >
      <InfoSection title="1. What we collect">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong className="text-foreground">Account details:</strong> name,
            email address, hashed password, chosen role, profile photo and the
            date you joined.
          </li>
          <li>
            <strong className="text-foreground">
              Contact details you add:
            </strong>{" "}
            phone number, delivery address and (for vendors) restaurant name.
          </li>
          <li>
            <strong className="text-foreground">Order data:</strong> item,
            quantity, total, delivery date, address, special instructions and
            status history.
          </li>
          <li>
            <strong className="text-foreground">Reviews:</strong> your rating
            and comment, shown publicly next to your name and photo.
          </li>
          <li>
            <strong className="text-foreground">Payments:</strong> Stripe
            session identifiers, amount, currency and status. We never see or
            store your card number.
          </li>
        </ul>
      </InfoSection>

      <InfoSection title="2. How it is used">
        <p>
          To run your account, show your orders and reviews, let vendors fulfil
          orders, enforce plan limits, prevent fraud and respond to support
          requests. We do not sell personal data.
        </p>
      </InfoSection>

      <InfoSection title="3. Who can see it">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Vendors see the name, delivery address, instructions and item of
            customers who order from them.
          </li>
          <li>
            Administrators can view all accounts, menu submissions and
            transactions in order to operate and secure the platform.
          </li>
          <li>
            Stripe processes payments under its own privacy policy; we receive
            only the payment outcome.
          </li>
          <li>
            Profile photos are hosted by our image hosting provider so they can
            be displayed in reviews and menus.
          </li>
        </ul>
      </InfoSection>

      <InfoSection title="4. Google sign-in">
        <p>
          If you choose Continue with Google, Google shares your name, email
          address and profile picture with us so we can create or match your
          account. We do not receive your Google password.
        </p>
      </InfoSection>

      <InfoSection title="5. Cookies and local storage">
        <p>
          We use a session cookie to keep you signed in, and a small preference
          entry to remember whether you chose light or dark mode. Clearing your
          browser data signs you out.
        </p>
      </InfoSection>

      <InfoSection title="6. Your choices">
        <p>
          You can edit your name, photo, phone, address and restaurant name any
          time from{" "}
          <Link
            href="/profile"
            className="font-medium text-orange-600 hover:underline dark:text-orange-400"
          >
            profile settings
          </Link>
          . To correct your email, delete your account or withdraw a review,
          contact support and we will act on verified requests.
        </p>
      </InfoSection>

      <InfoSection title="7. Retention and security">
        <p>
          Account and order records are kept while your account is active and
          afterwards only as long as needed for accounting and dispute handling.
          Passwords are hashed by our authentication provider, and role, status
          and plan are enforced on the server — the browser can never grant
          them.
        </p>
      </InfoSection>

      <InfoSection title="8. Contact">
        <p>
          Privacy questions:{" "}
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
