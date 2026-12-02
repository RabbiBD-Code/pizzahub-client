import Link from "next/link"
import {
  ArrowUpRight,
  Clock,
  Heart,
  Mail,
  MapPin,
  Phone,
  Pizza,
} from "lucide-react"

import { MENU_CATEGORIES } from "@/lib/menu"

const companyLinks = [
  { label: "About us", href: "/about" },
  { label: "Contact us", href: "/contact" },
  { label: "FAQs", href: "/faq" },
  { label: "Help center", href: "/help" },
] as const

const supportLinks = [
  { label: "Privacy policy", href: "/privacy-policy" },
  { label: "Terms & conditions", href: "/terms" },
  { label: "Sign in", href: "/signin" },
  { label: "Create account", href: "/signup" },
] as const

const Footer = () => {
  return (
    <footer className="relative overflow-hidden bg-neutral-950 text-neutral-300">
      <div
        aria-hidden="true"
        className="absolute -top-40 left-1/4 size-96 rounded-full bg-orange-500/10 blur-3xl"
      />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-orange-500/50 to-transparent" />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.8fr_1fr] lg:gap-12">
          <div>
            <Link href="/" className="group inline-flex items-center gap-2.5">
              <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-lg shadow-orange-500/20 transition-transform duration-300 group-hover:scale-105">
                <Pizza className="size-5" aria-hidden="true" />
              </span>
              <span className="text-2xl font-black tracking-tight text-white">
                Pizza<span className="text-orange-400">Hub</span>
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-7 text-neutral-400">
              Wood-fired pizza from kitchens near you. Fresh dough, generous
              toppings and delivery that beats the cheese going cold.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-neutral-300">
                Wood-fired
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-neutral-300">
                Local kitchens
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-neutral-300">
                Fresh daily
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold tracking-[0.18em] text-white uppercase">
              Menu
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              {MENU_CATEGORIES.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/menu?category=${category.slug}`}
                    className="inline-flex items-center gap-1 text-neutral-400 transition-colors hover:text-orange-400"
                  >
                    {category.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold tracking-[0.18em] text-white uppercase">
              Company
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              {companyLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1 text-neutral-400 transition-colors hover:text-orange-400"
                  >
                    {link.label}
                    <ArrowUpRight
                      className="size-3 opacity-0 transition-opacity group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>

            <h3 className="mt-7 text-sm font-semibold tracking-[0.18em] text-white uppercase">
              Support
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              {supportLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-neutral-400 transition-colors hover:text-orange-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold tracking-[0.18em] text-white uppercase">
              Get in touch
            </h3>
            <ul className="mt-5 space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 size-4 shrink-0 text-orange-400"
                  aria-hidden="true"
                />
                <span className="text-neutral-400">Dhaka, Bangladesh</span>
              </li>

              <li className="flex items-center gap-3">
                <Phone
                  className="size-4 shrink-0 text-orange-400"
                  aria-hidden="true"
                />
                <a
                  href="tel:+8801700000000"
                  className="text-neutral-400 transition-colors hover:text-orange-400"
                >
                  +880 1700-000000
                </a>
              </li>

              <li className="flex items-center gap-3">
                <Mail
                  className="size-4 shrink-0 text-orange-400"
                  aria-hidden="true"
                />
                <a
                  href="mailto:support@pizzahub.com"
                  className="break-all text-neutral-400 transition-colors hover:text-orange-400"
                >
                  support@pizzahub.com
                </a>
              </li>

              <li className="flex items-center gap-3">
                <Clock
                  className="size-4 shrink-0 text-orange-400"
                  aria-hidden="true"
                />
                <span className="text-neutral-400">
                  Open daily · 10 AM – 11 PM
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6">
          <div className="flex flex-col items-center justify-between gap-3 text-center text-sm sm:flex-row sm:text-left">
            <p className="text-neutral-500">
              © {new Date().getFullYear()} PizzaHub. All rights reserved.
            </p>

            <p className="inline-flex items-center gap-1.5 text-neutral-500">
              Made with
              <Heart
                className="size-3.5 fill-orange-500 text-orange-500"
                aria-hidden="true"
              />
              for pizza lovers.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
