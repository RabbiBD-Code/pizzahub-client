"use client"

import { use, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Pizza,
  UserRound,
  Store,
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  ArrowRight,
  CheckCircle2,
} from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { safeNextPath } from "@/lib/next-path"
import { dashboardHref } from "@/lib/roles"

type SignUpPageProps = {
  searchParams: Promise<{ next?: string | string[] }>
}

export default function SignUpPage({ searchParams }: SignUpPageProps) {
  const params = use(searchParams)
  const router = useRouter()

  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [role, setRole] = useState<"customer" | "vendor">("customer")

  // Only same-site paths are accepted; otherwise fall back to the dashboard.
  const nextPath = safeNextPath(params.next)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage("")

    const values = Object.fromEntries(new FormData(event.currentTarget))

    if (values.password !== values.confirmPassword) {
      setErrorMessage("Passwords do not match.")
      return
    }

    setLoading(true)

    try {
      const { error } = await authClient.signUp.email({
        name: String(values.name),
        email: String(values.email),
        password: String(values.password),
        role, // "customer" or "vendor"
      })

      if (error) {
        setErrorMessage(error.message || "Registration failed.")
        return
      }

      router.replace(nextPath ?? dashboardHref(role))
      router.refresh()
    } catch {
      setErrorMessage("Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  function handleGoogleSignUp() {
    setErrorMessage("")
    setLoading(true)

    authClient.signIn.social({
      provider: "google",
      callbackURL: nextPath ?? "/dashboard",
      errorCallbackURL: "/signup?error=google",
      requestSignUp: true,
    })
  }

  const inputClass =
    "w-full rounded-xl border border-input bg-background/60 py-3 pl-11 pr-4 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-orange-500 focus:bg-background focus:ring-4 focus:ring-orange-500/10"

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-12">
      {/* Background Decorations */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-80 w-80 rounded-full bg-orange-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 -bottom-32 h-96 w-96 rounded-full bg-amber-500/20 blur-3xl" />

      <div className="relative z-10 w-full max-w-5xl overflow-hidden rounded-3xl border border-border bg-card shadow-2xl shadow-orange-900/10">
        <div className="grid md:grid-cols-2">
          {/* Left Side */}
          <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-orange-600 via-orange-500 to-amber-500 p-10 text-white md:flex">
            <div className="absolute top-20 -right-20 h-72 w-72 rounded-full border-[40px] border-white/10" />
            <div className="absolute -bottom-20 -left-20 h-96 w-96 rounded-full border-[40px] border-white/10" />

            <Link href="/" className="relative z-10 flex items-center gap-2">
              <div className="rounded-xl bg-white/20 p-2 backdrop-blur-sm">
                <Pizza size={28} />
              </div>
              <span className="text-2xl font-extrabold">PizzaHub</span>
            </Link>

            <div className="relative z-10 my-12">
              <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wider backdrop-blur-sm">
                WELCOME TO PIZZAHUB
              </span>

              <h1 className="mt-7 text-4xl leading-tight font-extrabold">
                Great food.
                <br />
                Great moments.
                <br />
                <span className="text-orange-100">One destination.</span>
              </h1>

              <p className="mt-5 max-w-sm text-sm leading-7 text-orange-50">
                Discover delicious pizzas, explore amazing restaurants, and
                enjoy your favorite food with PizzaHub.
              </p>

              <div className="mt-8 space-y-4 text-sm">
                {[
                  "Discover delicious food",
                  "Order from your favorite restaurants",
                  "Enjoy a simple ordering experience",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <CheckCircle2 size={19} className="shrink-0" />
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <p className="relative z-10 text-xs text-orange-100">
              © {new Date().getFullYear()} PizzaHub. Made for pizza lovers.
            </p>
          </div>

          {/* Right Side - Signup Form */}
          <div className="p-6 sm:p-10 lg:p-12">
            <Link href="/" className="mb-8 flex items-center gap-2 md:hidden">
              <Pizza className="text-orange-600" size={27} />
              <span className="text-xl font-extrabold text-foreground">
                Pizza<span className="text-orange-600">Hub</span>
              </span>
            </Link>

            <div className="mb-8">
              <p className="mb-2 text-sm font-semibold text-orange-600">
                GET STARTED TODAY
              </p>

              <h2 className="text-3xl font-extrabold tracking-tight text-foreground">
                Create account
              </h2>

              <p className="mt-2 text-sm text-muted-foreground">
                Join PizzaHub and get started with your food journey.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-foreground">
                  Full name
                </label>
                <div className="relative">
                  <User
                    className="absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground"
                    size={18}
                  />
                  <input
                    name="name"
                    type="text"
                    required
                    placeholder="Enter your full name"
                    autoComplete="name"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-foreground">
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    className="absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground"
                    size={18}
                  />
                  <input
                    name="email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    autoComplete="email"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Role */}
              <div>
                <label className="mb-3 block text-sm font-semibold text-foreground">
                  Choose your account type
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole("customer")}
                    aria-pressed={role === "customer"}
                    className={`rounded-xl border p-4 text-left transition ${
                      role === "customer"
                        ? "border-orange-500 bg-orange-500/10 ring-2 ring-orange-500/20"
                        : "border-border hover:border-orange-400"
                    }`}
                  >
                    <UserRound
                      size={23}
                      className={
                        role === "customer"
                          ? "text-orange-600"
                          : "text-muted-foreground"
                      }
                    />
                    <p className="mt-2 text-sm font-bold text-foreground">
                      Customer
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Order delicious food
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole("vendor")}
                    aria-pressed={role === "vendor"}
                    className={`rounded-xl border p-4 text-left transition ${
                      role === "vendor"
                        ? "border-orange-500 bg-orange-500/10 ring-2 ring-orange-500/20"
                        : "border-border hover:border-orange-400"
                    }`}
                  >
                    <Store
                      size={23}
                      className={
                        role === "vendor"
                          ? "text-orange-600"
                          : "text-muted-foreground"
                      }
                    />
                    <p className="mt-2 text-sm font-bold text-foreground">
                      Vendor
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Manage your restaurant
                    </p>
                  </button>
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-foreground">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground"
                    size={18}
                  />
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    placeholder="Minimum 8 characters"
                    autoComplete="new-password"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute top-1/2 right-4 -translate-y-1/2 text-muted-foreground hover:text-orange-600"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-foreground">
                  Confirm password
                </label>
                <div className="relative">
                  <Lock
                    className="absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground"
                    size={18}
                  />
                  <input
                    name="confirmPassword"
                    type={showConfirm ? "text" : "password"}
                    required
                    minLength={8}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute top-1/2 right-4 -translate-y-1/2 text-muted-foreground hover:text-orange-600"
                    aria-label="Toggle confirm password visibility"
                  >
                    {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Error */}
              {errorMessage && (
                <p
                  role="alert"
                  className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                >
                  {errorMessage}
                </p>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-orange-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-orange-500/30 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating account..." : "Create your account"}
                {!loading && (
                  <ArrowRight
                    size={18}
                    className="transition group-hover:translate-x-1"
                  />
                )}
              </button>
            </form>

            <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" />
              or
              <span className="h-px flex-1 bg-border" />
            </div>

            <button
              type="button"
              onClick={handleGoogleSignUp}
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-input bg-background px-4 py-3 text-sm font-semibold transition hover:bg-muted disabled:opacity-50"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1Z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9l3.66-2.84Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.05l3.66 2.84c.87-2.6 3.3-4.51 6.16-4.51Z"
                />
              </svg>
              Continue with Google
            </button>

            <div className="mt-7 text-center">
              <p className="text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link
                  href="/signin"
                  className="font-bold text-orange-600 hover:text-orange-700"
                >
                  Sign in
                </Link>
              </p>
            </div>

            <p className="mt-8 text-center text-xs leading-5 text-muted-foreground">
              By creating an account, you agree to our{" "}
              <Link href="/terms" className="text-orange-600 hover:underline">
                Terms
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy-policy"
                className="text-orange-600 hover:underline"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
