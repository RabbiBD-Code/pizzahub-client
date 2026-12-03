import jwt from "jsonwebtoken"
import { headers } from "next/headers"

import type { ActionState, ActionResult } from "@/lib/action-state"
import { auth } from "@/lib/auth"

/**
 * Server-side client for the PizzaHub Express API.
 *
 * Every read and write from Next.js goes through `apiFetch`, which attaches a
 * short-lived JWT signed with `JWT_SECRET`. The API verifies that token and
 * then re-reads the user from MongoDB, so roles are never trusted from here.
 *
 * This module imports Better Auth (and therefore MongoDB) — import it only
 * from server components, server actions and route handlers.
 */

export type ApiMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE"

type ApiFetchOptions = {
  method?: ApiMethod
  /** JSON body. Omit it for GET/DELETE requests. */
  body?: unknown
  /** Attach a bearer token. Defaults to `true`; pass `false` for public reads. */
  auth?: boolean
  /** Reuse a token you already fetched instead of resolving the session again. */
  token?: string | null
  timeoutMs?: number
}

export class ApiError extends Error {
  status: number
  errors: Record<string, string>

  constructor(
    message: string,
    status: number,
    errors: Record<string, string> = {}
  ) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.errors = errors
  }
}

export function getApiBaseUrl(): string {
  const configured =
    process.env.API_URL?.trim() || process.env.MENU_API_URL?.trim()

  if (!configured) {
    throw new Error(
      "API_URL is not configured. Add API_URL=http://localhost:5000 to the server environment."
    )
  }

  return configured.replace(/\/+$/, "")
}

/**
 * Signs a short-lived JWT for the signed-in session. `role` is included for
 * debugging only — the API always re-reads it from MongoDB.
 */
export async function getApiToken(): Promise<string | null> {
  const session = await auth.api.getSession({ headers: await headers() })
  const user = session?.user

  if (!user?.id) return null

  const secret = process.env.JWT_SECRET

  if (!secret) {
    throw new Error(
      "JWT_SECRET is not configured. It must match the API server's JWT_SECRET."
    )
  }

  const role = (user as { role?: unknown }).role
  const expiresIn = process.env.JWT_EXPIRES_IN || "7d"

  return jwt.sign(
    { sub: user.id, role: typeof role === "string" ? role : "customer" },
    secret,
    { expiresIn: expiresIn as jwt.SignOptions["expiresIn"] }
  )
}

/** Builds `?a=1&b=2` while dropping empty values. */
export function buildQuery(
  params: Record<string, string | number | boolean | undefined | null>
): string {
  const search = new URLSearchParams()

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue
    search.set(key, String(value))
  }

  const query = search.toString()
  return query ? `?${query}` : ""
}

const NETWORK_MESSAGE = "The server could not be reached. Please try again."
const TIMEOUT_MESSAGE = "The server took too long to respond. Please try again."

/**
 * Uploads (menu images, avatars) have to travel to the API and then to the
 * image host, so they get a much larger budget than a plain read.
 */
const DEFAULT_TIMEOUT_MS = 30_000
const UPLOAD_TIMEOUT_MS = 180_000

/** Picks the right budget for a request: anything with a body is an upload. */
function timeoutFor(options: ApiFetchOptions, method: ApiMethod): number {
  if (options.timeoutMs !== undefined) return options.timeoutMs
  if (method === "GET" || method === "DELETE") return DEFAULT_TIMEOUT_MS
  return UPLOAD_TIMEOUT_MS
}

/** True when the failure was our own deadline, not the network going down. */
function isTimeout(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error.name === "TimeoutError" || error.name === "AbortError")
  )
}

/**
 * Calls the Express API and returns the parsed JSON body.
 * Throws an `ApiError` carrying the server's message on any non-2xx response.
 */
export async function apiFetch<T = unknown>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  const { method = "GET", body, auth: needsAuth = true } = options

  const timeoutMs = timeoutFor(options, method)

  const base = getApiBaseUrl()
  const url = `${base}${path.startsWith("/") ? path : `/${path}`}`

  const requestHeaders = new Headers({ accept: "application/json" })

  if (body !== undefined) {
    requestHeaders.set("content-type", "application/json")
  }

  if (needsAuth) {
    const token =
      options.token === undefined ? await getApiToken() : options.token

    if (!token) {
      throw new ApiError("Your session has expired. Please sign in again.", 401)
    }

    requestHeaders.set("authorization", `Bearer ${token}`)
  }

  let response: Response

  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    })
  } catch (error) {
    throw new ApiError(isTimeout(error) ? TIMEOUT_MESSAGE : NETWORK_MESSAGE, 0)
  }

  const payload = (await response.json().catch(() => null)) as {
    error?: string
    message?: string
    errors?: Record<string, string>
  } | null

  if (!response.ok) {
    const message =
      payload?.error ||
      payload?.message ||
      (response.status === 401
        ? "Your session has expired. Please sign in again."
        : response.status === 403
          ? "You do not have permission to do that."
          : NETWORK_MESSAGE)

    throw new ApiError(message, response.status, payload?.errors ?? {})
  }

  return payload as T
}

/** Like `apiFetch`, but treats a 404 as "not found" instead of an error. */
export async function apiFetchOrNull<T = unknown>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<T | null> {
  try {
    return await apiFetch<T>(path, options)
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 404 || error.status === 403)
    ) {
      return null
    }
    throw error
  }
}

/* -------------------------------------------------------------------------- */
/* Error helpers for server actions                                            */
/* -------------------------------------------------------------------------- */

function describeError(error: unknown): {
  message: string
  status: number
  errors: Record<string, string>
} {
  if (error instanceof ApiError) {
    return {
      message: error.message,
      status: error.status,
      errors: error.errors,
    }
  }

  if (error instanceof Error && error.message) {
    return { message: error.message, status: 0, errors: {} }
  }

  return {
    message: "Something went wrong. Please try again.",
    status: 0,
    errors: {},
  }
}

/** Converts any thrown error into the `{ ok, message }` shape actions return. */
export function toActionResult(error: unknown): ActionResult {
  return { ok: false, message: describeError(error).message }
}

/** Converts any thrown error into the `ActionState` shape forms consume. */
export function toErrorActionState(error: unknown): ActionState {
  const { message, errors } = describeError(error)

  return {
    status: "error",
    message,
    fieldErrors: Object.keys(errors).length > 0 ? errors : undefined,
  }
}
