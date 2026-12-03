"use client"

import { useRouter } from "next/navigation"
import { useTransition } from "react"
import { MapPin, Search, X } from "lucide-react"

import { Input } from "@/components/ui/input"
import { MENU_LOCATIONS, MENU_SORTS } from "@/lib/menu"
import { cn } from "@/lib/utils"

type MenuFilterBarProps = {
  search: string
  location: string
  sort: string
}

function selectClass() {
  return cn(
    "h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm transition-colors outline-none",
    "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
    "dark:bg-input/30"
  )
}

/**
 * Search / location / sort controls for the public menu. Every keystroke
 * updates the URL instead of a local state, so results stay shareable and a
 * reload returns the same list.
 */
export function MenuFilterBar({ search, location, sort }: MenuFilterBarProps) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  function apply(
    next: Partial<Record<"search" | "location" | "sort", string>>
  ) {
    const params = new URLSearchParams(window.location.search)

    const values = { search, location, sort, ...next }

    for (const [key, value] of Object.entries(values)) {
      if (value) params.set(key, value)
      else params.delete(key)
    }

    params.delete("page")

    startTransition(() => {
      router.push(`/menu${params.toString() ? `?${params}` : ""}`, {
        scroll: false,
      })
    })
  }

  return (
    <div className="grid gap-3 rounded-2xl border border-border/70 bg-card p-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          apply({ search: String(data.get("search") ?? "").trim() })
        }}
        className="relative"
      >
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          name="search"
          defaultValue={search}
          placeholder="Search pizzas, sides, drinks…"
          className="pl-9"
          aria-label="Search the menu"
        />
        {search ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => apply({ search: "" })}
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </form>

      <label className="relative">
        <span className="sr-only">Filter by location</span>
        <MapPin
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <select
          className={cn(selectClass(), "pl-9")}
          defaultValue={location}
          disabled={pending}
          onChange={(event) => apply({ location: event.target.value })}
        >
          <option value="">Any location</option>
          {MENU_LOCATIONS.map((area) => (
            <option key={area} value={area}>
              {area}
            </option>
          ))}
        </select>
      </label>

      <label className="relative">
        <span className="sr-only">Sort menu items</span>
        <select
          className={selectClass()}
          defaultValue={sort}
          disabled={pending}
          onChange={(event) => apply({ sort: event.target.value })}
        >
          {MENU_SORTS.map((option) => (
            <option key={option.key} value={option.key}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
