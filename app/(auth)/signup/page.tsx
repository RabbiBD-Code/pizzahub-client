"use client"

import { authClient } from "@/lib/auth-client"
import { dashboardHref } from "@/lib/roles"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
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

export default function SignUpPage() {
  const router = useRouter()

  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [role, setRole] = useState<"customer" | "vendor">("customer")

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
      const { data, error } = await authClient.signUp.email({
        name: String(values.name),
        email: String(values.email),
        password: String(values.password),
        role, // "customer" or "vendor"
      })

      if (error) {
        setErrorMessage(error.message || "Registration failed.")
        return
      }
      if (data) {
        console.log("Registration successful:", data)
      }

      router.replace(dashboardHref(role))
      router.refresh()
    } catch {
      setErrorMessage("Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50/70 py-3 pl-11 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/10"

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#fffaf5] px-4 py-12">
      {/* Background Decorations */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-80 w-80 rounded-full bg-orange-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 -bottom-32 h-96 w-96 rounded-full bg-amber-200/40 blur-3xl" />

      <div className="relative z-10 w-full max-w-5xl overflow-hidden rounded-3xl border border-white bg-white shadow-2xl shadow-orange-900/10">
        <div className="grid md:grid-cols-2">
          {/* Left Side */}
          <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-orange-600 via-orange-500 to-amber-500 p-10 text-white md:flex">
            <div className="absolute top-20 -right-20 h-72 w-72 rounded-full border-[40px] border-white/10" />
            <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full border-[40px] border-white/10" />

            <Link href="/" className="relative z-10 flex items-center gap-2">
              <div className="rounded-xl bg-white/20 p-2 backdrop-blur-sm">
                <Pizza size={28} />
              </div>
              <span className="text-2xl font-extrabold">PizzaHub</span>
            </Link>

            <div className="relative z-10 my-12">
              <span className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wider backdrop-blur-sm">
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
              <span className="text-xl font-extrabold text-gray-900">
                Pizza<span className="text-orange-600">Hub</span>
              </span>
            </Link>

            <div className="mb-8">
              <p className="mb-2 text-sm font-semibold text-orange-600">
                GET STARTED TODAY
              </p>

              <h2 className="text-3xl font-extrabold tracking-tight text-gray-900">
                Create account
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Join PizzaHub and get started with your food journey.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Full name
                </label>
                <div className="relative">
                  <User
                    className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-400"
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
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-400"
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
                <label className="mb-3 block text-sm font-semibold text-gray-700">
                  Choose your account type
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole("customer")}
                    className={`rounded-xl border p-4 text-left transition ${
                      role === "customer"
                        ? "border-orange-500 bg-orange-50 ring-2 ring-orange-500/20"
                        : "border-gray-200 hover:border-orange-300"
                    }`}
                  >
                    <UserRound
                      size={23}
                      className={
                        role === "customer"
                          ? "text-orange-600"
                          : "text-gray-400"
                      }
                    />
                    <p className="mt-2 text-sm font-bold text-gray-900">
                      Customer
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Order delicious food
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole("vendor")}
                    className={`rounded-xl border p-4 text-left transition ${
                      role === "vendor"
                        ? "border-orange-500 bg-orange-50 ring-2 ring-orange-500/20"
                        : "border-gray-200 hover:border-orange-300"
                    }`}
                  >
                    <Store
                      size={23}
                      className={
                        role === "vendor" ? "text-orange-600" : "text-gray-400"
                      }
                    />
                    <p className="mt-2 text-sm font-bold text-gray-900">
                      Vendor
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Manage your restaurant
                    </p>
                  </button>
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-400"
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
                    className="absolute top-1/2 right-4 -translate-y-1/2 text-gray-400 hover:text-orange-600"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Confirm password
                </label>
                <div className="relative">
                  <Lock
                    className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-400"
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
                    className="absolute top-1/2 right-4 -translate-y-1/2 text-gray-400 hover:text-orange-600"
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
                  className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600"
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

            <div className="mt-7 text-center">
              <p className="text-sm text-gray-500">
                Already have an account?{" "}
                <Link
                  href="/signin"
                  className="font-bold text-orange-600 hover:text-orange-700"
                >
                  Sign in
                </Link>
              </p>
            </div>

            <p className="mt-8 text-center text-xs leading-5 text-gray-400">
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
