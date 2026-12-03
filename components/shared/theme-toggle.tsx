"use client"

import { useTheme } from "next-themes"
import { Moon, Sun } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * Light / dark switch for the top bar.
 *
 * The `d` keyboard shortcut still works (see `components/theme-provider.tsx`);
 * this button is the visible way to reach the same toggle.
 *
 * The icons are chosen with CSS (`dark:` variants) rather than state, so the
 * server and the first client render always agree — no hydration mismatch.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { setTheme } = useTheme()

  function toggle() {
    // Read the class directly: it is always current, even before next-themes
    // has finished its own first render.
    const isDark = document.documentElement.classList.contains("dark")
    setTheme(isDark ? "light" : "dark")
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark mode"
      title="Toggle theme (press D)"
      className={cn(
        "rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
        className
      )}
    >
      <Sun className="size-5 dark:hidden" aria-hidden="true" />
      <Moon className="hidden size-5 dark:block" aria-hidden="true" />
    </button>
  )
}
