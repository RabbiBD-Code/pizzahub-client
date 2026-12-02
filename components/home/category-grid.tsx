"use client"

import Link from "next/link"
import {
  Beef,
  ChevronRight,
  CupSoda,
  Leaf,
  Pizza,
  Sparkles,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react"

import { Stagger, StaggerItem } from "@/components/shared/motion"
import { MENU_CATEGORIES, type MenuCategorySlug } from "@/lib/menu"
import { cn } from "@/lib/utils"

type CategoryStyle = {
  icon: LucideIcon
  glow: string
  iconClass: string
}

const categoryStyles: Record<MenuCategorySlug, CategoryStyle> = {
  classic: {
    icon: Pizza,
    glow: "from-orange-500/15 via-amber-500/5 to-transparent",
    iconClass:
      "bg-orange-500/10 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400",
  },
  vegetarian: {
    icon: Leaf,
    glow: "from-emerald-500/15 via-emerald-500/5 to-transparent",
    iconClass:
      "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
  },
  "meat-lovers": {
    icon: Beef,
    glow: "from-red-500/15 via-orange-500/5 to-transparent",
    iconClass:
      "bg-red-500/10 text-red-600 dark:bg-red-500/15 dark:text-red-400",
  },
  specialty: {
    icon: Sparkles,
    glow: "from-violet-500/15 via-fuchsia-500/5 to-transparent",
    iconClass:
      "bg-violet-500/10 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400",
  },
  sides: {
    icon: UtensilsCrossed,
    glow: "from-amber-500/15 via-yellow-500/5 to-transparent",
    iconClass:
      "bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",
  },
  "beverages-desserts": {
    icon: CupSoda,
    glow: "from-sky-500/15 via-cyan-500/5 to-transparent",
    iconClass:
      "bg-sky-500/10 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400",
  },
}

export function CategoryGrid({
  counts,
}: {
  counts?: Record<MenuCategorySlug, number>
}) {
  return (
    <Stagger className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-6">
      {MENU_CATEGORIES.map((category) => {
        const style = categoryStyles[category.slug]
        const Icon = style.icon
        const count = counts?.[category.slug]

        return (
          <StaggerItem key={category.slug} className="h-full">
            <Link
              href={`/menu?category=${category.slug}`}
              className="group relative flex h-full min-h-44 flex-col justify-between overflow-hidden rounded-3xl border border-border/70 bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-500/40 hover:shadow-lg hover:shadow-orange-950/5"
            >
              <div
                aria-hidden="true"
                className={cn(
                  "absolute inset-0 bg-gradient-to-br opacity-0 transition-opacity duration-300 group-hover:opacity-100",
                  style.glow
                )}
              />

              <div className="relative">
                <span
                  className={cn(
                    "flex size-11 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110",
                    style.iconClass
                  )}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-semibold tracking-tight">
                  {category.label}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
                  {category.description}
                </p>
              </div>

              <div className="relative mt-5 flex items-center justify-between text-xs">
                <span className="font-medium text-muted-foreground">
                  {typeof count === "number"
                    ? `${count} ${count === 1 ? "item" : "items"}`
                    : "Explore"}
                </span>
                <ChevronRight
                  className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </div>
            </Link>
          </StaggerItem>
        )
      })}
    </Stagger>
  )
}
