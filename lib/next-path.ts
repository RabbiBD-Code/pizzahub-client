/**
 * Post-sign-in redirect helper.
 *
 * `?next=` is user-controlled, so it is only ever honoured when it is a
 * same-site path. Anything else (an absolute URL, a protocol-relative `//evil.com`,
 * a backslash variant or an over-long value) falls back to `null` and the
 * caller uses the role dashboard instead. This keeps an open redirect out of
 * the sign-in flow.
 */
export function safeNextPath(
  value: string | string[] | undefined | null
): string | null {
  const raw = Array.isArray(value) ? value[0] : value
  if (typeof raw !== "string") return null

  const path = raw.trim()

  // Must be a normal in-app path.
  if (!path.startsWith("/")) return null
  // `//host` and `/\host` are protocol-relative URLs.
  if (path.startsWith("//") || path.startsWith("/\\")) return null
  // Reject `javascript:`-style values smuggled after the slash.
  if (path.includes(":")) return null
  if (path.length > 512) return null

  return path
}
