"use client"

import { use, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { authClient } from "@/lib/auth-client"
import { safeNextPath } from "@/lib/next-path"
import { dashboardHref, normalizeUserRole } from "@/lib/roles"

type SignInPageProps = {
  searchParams: Promise<{ next?: string | string[]; error?: string | string[] }>
}

export default function SignInPage({ searchParams }: SignInPageProps) {
  const params = use(searchParams)
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(
    params.error ? "Google sign-in failed. Please try again." : null
  )

  // Only same-site paths are accepted; otherwise fall back to the dashboard.
  const nextPath = safeNextPath(params.next)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    const values = Object.fromEntries(new FormData(event.currentTarget))
    setIsSubmitting(true)

    try {
      const { data, error: signInError } = await authClient.signIn.email({
        email: values.email as string,
        password: values.password as string,
        rememberMe: true,
      })

      if (signInError) {
        setError(signInError.message || "Unable to sign in.")
        return
      }

      const role = normalizeUserRole(
        (data.user as typeof data.user & { role?: unknown }).role
      )
      router.replace(nextPath ?? dashboardHref(role))
      router.refresh()
    } catch {
      setError("Something went wrong. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleGoogleSignIn() {
    setError(null)
    setIsSubmitting(true)

    // Better Auth runs the whole OAuth round trip and brings the browser back
    // to `callbackURL`. A new Google account has no known role yet, so the
    // generic `/dashboard` route picks the destination from the database.
    authClient.signIn.social({
      provider: "google",
      callbackURL: nextPath ?? "/dashboard",
      errorCallbackURL: "/signin?error=google",
      requestSignUp: false,
    })
  }

  return (
    <main className="mx-auto flex max-w-md flex-col px-4 py-16">
      <div className="rounded-2xl border border-input bg-card p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-card-foreground">
          Welcome back
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sign in to order your favorite pizza.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div className="space-y-2">
            <label htmlFor="email" className="block text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@example.com"
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="block text-sm font-medium">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              placeholder="Enter your password"
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:opacity-50"
          >
            {isSubmitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          or
          <span className="h-px flex-1 bg-border" />
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-3 rounded-lg border border-input bg-background px-4 py-2.5 text-sm font-semibold transition hover:bg-muted disabled:opacity-50"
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

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="font-medium text-orange-600 hover:underline"
          >
            Sign up
          </Link>
        </p>
      </div>
    </main>
  )
}
