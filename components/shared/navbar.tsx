"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Pizza,
  Settings,
  ShieldCheck,
  Store,
  User,
  X,
} from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { dashboardHref, normalizeUserRole, roleLabel } from "@/lib/roles"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import { cn } from "@/lib/utils"

export default function Navbar() {
  const { data: session, isPending } = authClient.useSession()
  const [mobileOpen, setMobileOpen] = useState(false)

  const pathname = usePathname()
  const router = useRouter()

  const user = session?.user

  // The role field is user-supplied, so normalize it before routing on it.
  const role = normalizeUserRole(
    (user as typeof user & { role?: unknown })?.role
  )

  const isLoggedIn = !!user
  const dashboardLink = dashboardHref(role)

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Browse Menu", href: "/menu" },
    ...(isLoggedIn && role === "customer"
      ? [{ name: "My Orders", href: "/customer/orders" }]
      : []),
    ...(isLoggedIn && role === "vendor"
      ? [
          { name: "Manage Menu", href: "/vendor/menu" },
          { name: "Subscription", href: "/vendor/subscription" },
        ]
      : []),
    ...(isLoggedIn && role === "admin"
      ? [
          { name: "Admin", href: "/admin/dashboard" },
          { name: "Users", href: "/admin/users" },
          { name: "Menu Review", href: "/admin/menu" },
        ]
      : []),
  ]

  const handleLogout = async () => {
    try {
      await authClient.signOut()
      setMobileOpen(false)
      router.push("/")
      router.refresh()
    } catch (error) {
      console.error("Logout failed:", error)
    }
  }

  const linkClass = (href: string) =>
    cn(
      "relative text-sm font-medium transition-colors hover:text-orange-600 dark:hover:text-orange-400",
      pathname === href
        ? "text-orange-600 dark:text-orange-400"
        : "text-muted-foreground"
    )

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/65">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-2.5"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-lg shadow-orange-500/25 transition-transform duration-300 group-hover:scale-105">
            <Pizza className="size-5" aria-hidden="true" />
          </span>
          <span className="text-xl font-black tracking-tight">
            Pizza
            <span className="text-orange-600 dark:text-orange-400">Hub</span>
          </span>
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={linkClass(link.href)}
            >
              {link.name}
              {pathname === link.href ? (
                <motion.span
                  layoutId="navbar-active-link"
                  className="absolute inset-x-0 -bottom-1.5 h-0.5 rounded-full bg-orange-500"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              ) : null}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          {isPending ? (
            <div className="h-9 w-24 animate-pulse rounded-full bg-muted" />
          ) : !isLoggedIn ? (
            <>
              <Link
                href="/signin"
                className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-gradient-to-r from-orange-600 to-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-orange-500/25"
              >
                Sign Up
              </Link>
            </>
          ) : (
            <div className="group relative">
              <button
                type="button"
                className="flex items-center gap-2 rounded-full p-1.5 pr-3 transition-colors hover:bg-muted"
              >
                {user.image ? (
                  <Image
                    src={user.image}
                    alt={user.name || "User"}
                    width={36}
                    height={36}
                    unoptimized
                    className="size-9 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex size-9 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400">
                    <User className="size-5" aria-hidden="true" />
                  </span>
                )}

                <span className="max-w-28 truncate text-sm font-semibold">
                  {user.name}
                </span>
                <ChevronDown
                  className="size-4 text-muted-foreground transition-transform group-focus-within:rotate-180 group-hover:rotate-180"
                  aria-hidden="true"
                />
              </button>

              <div className="invisible absolute top-full right-0 mt-2 w-60 origin-top-right rounded-2xl border border-border/70 bg-popover p-2 opacity-0 shadow-xl shadow-black/10 transition-all duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                <div className="border-b px-3 py-2.5">
                  <p className="truncate text-sm font-semibold">{user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                  <p className="mt-1.5 inline-flex rounded-full bg-orange-500/10 px-2 py-0.5 text-[0.7rem] font-semibold text-orange-600 dark:text-orange-400">
                    {roleLabel(role)}
                  </p>
                </div>

                <Link
                  href={dashboardLink}
                  className="mt-1 flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors hover:bg-muted"
                >
                  {role === "admin" ? (
                    <ShieldCheck className="size-4" aria-hidden="true" />
                  ) : role === "vendor" ? (
                    <Store className="size-4" aria-hidden="true" />
                  ) : (
                    <LayoutDashboard className="size-4" aria-hidden="true" />
                  )}
                  Dashboard
                </Link>

                <Link
                  href="/profile"
                  className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors hover:bg-muted"
                >
                  <Settings className="size-4" aria-hidden="true" />
                  Profile Settings
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="rounded-full p-2 transition-colors hover:bg-muted"
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
          >
            {mobileOpen ? (
              <X className="size-6" />
            ) : (
              <Menu className="size-6" />
            )}
          </button>
        </div>
      </nav>

      <AnimatePresence initial={false}>
        {mobileOpen ? (
          <motion.div
            id="mobile-navigation"
            key="mobile-navigation"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            className="overflow-hidden border-t border-border/60 bg-background md:hidden"
          >
            <div className="mx-auto max-w-7xl space-y-1 px-4 py-4 sm:px-6">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "block rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    pathname === link.href
                      ? "bg-orange-500/10 text-orange-600 dark:text-orange-400"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {link.name}
                </Link>
              ))}

              {!isPending && !isLoggedIn ? (
                <div className="grid gap-2 pt-3">
                  <Link
                    href="/signin"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl border border-border px-3 py-2.5 text-center text-sm font-medium transition-colors hover:bg-muted"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl bg-gradient-to-r from-orange-600 to-orange-500 px-3 py-2.5 text-center text-sm font-semibold text-white shadow-lg shadow-orange-500/20"
                  >
                    Sign Up
                  </Link>
                </div>
              ) : null}

              {!isPending && isLoggedIn ? (
                <div className="space-y-1 border-t border-border/60 pt-3">
                  <div className="px-3 pb-2">
                    <p className="truncate text-sm font-semibold">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>

                  <Link
                    href={dashboardLink}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-muted"
                  >
                    <LayoutDashboard className="size-4" aria-hidden="true" />
                    Dashboard
                  </Link>

                  <Link
                    href="/profile"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-muted"
                  >
                    <Settings className="size-4" aria-hidden="true" />
                    Profile Settings
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                  >
                    <LogOut className="size-4" aria-hidden="true" />
                    Logout
                  </button>
                </div>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  )
}
