"use client"

import { Stagger } from "@/components/shared/motion"
import { MenuCard } from "@/components/menu/menu-card"
import type { MenuItem } from "@/lib/menu"
import { cn } from "@/lib/utils"

export function MenuGrid({
  items,
  className,
}: {
  items: MenuItem[]
  className?: string
}) {
  return (
    <Stagger
      className={cn(
        "grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6",
        className
      )}
    >
      {items.map((item) => (
        <MenuCard key={item.id} item={item} />
      ))}
    </Stagger>
  )
}
