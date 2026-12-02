"use client"

import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import { Clock, Flame, Leaf, Star } from "lucide-react"

import { fadeUp } from "@/components/shared/motion"
import { Badge } from "@/components/ui/badge"
import { formatMenuPrice, getMenuCategory, type MenuItem } from "@/lib/menu"
import { cn } from "@/lib/utils"

export function MenuCard({ item }: { item: MenuItem }) {
  const category = getMenuCategory(item.category)

  return (
    <motion.article
      variants={fadeUp}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="h-full"
    >
      <Link
        href={`/menu?category=${item.category}`}
        className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border/70 bg-card shadow-sm ring-1 ring-black/[0.02] transition-shadow duration-300 hover:shadow-xl hover:shadow-orange-950/10 dark:ring-white/5"
        aria-label={`${item.name} — ${category.label}`}
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          <Image
            src={item.image}
            alt={item.name}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-black/10" />

          <Badge className="absolute top-3 left-3 border-0 bg-white/95 text-neutral-900 shadow-sm backdrop-blur hover:bg-white">
            {category.label}
          </Badge>

          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            {item.rating.toFixed(1)}
          </span>

          <div className="absolute inset-x-3 bottom-3 flex items-center justify-between text-xs font-medium text-white">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1 backdrop-blur">
              <Clock className="size-3.5" aria-hidden="true" />
              {item.prepTimeMinutes} min
            </span>

            <span className="flex items-center gap-1.5">
              {item.isVegetarian ? (
                <span
                  className="inline-flex size-7 items-center justify-center rounded-full bg-emerald-500/90 text-white"
                  title="Vegetarian"
                >
                  <Leaf className="size-3.5" aria-hidden="true" />
                  <span className="sr-only">Vegetarian</span>
                </span>
              ) : null}
              {item.isSpicy ? (
                <span
                  className="inline-flex size-7 items-center justify-center rounded-full bg-red-500/90 text-white"
                  title="Spicy"
                >
                  <Flame className="size-3.5" aria-hidden="true" />
                  <span className="sr-only">Spicy</span>
                </span>
              ) : null}
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-lg leading-snug font-semibold tracking-tight">
              {item.name}
            </h3>
            <span className="shrink-0 text-base font-bold text-orange-600 dark:text-orange-400">
              {formatMenuPrice(item.price)}
            </span>
          </div>

          <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
            {item.description}
          </p>

          <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Star
                className={cn(
                  "size-3.5 fill-amber-400 text-amber-400",
                  item.reviewCount === 0 && "opacity-40"
                )}
                aria-hidden="true"
              />
              {item.reviewCount.toLocaleString("en-US")} reviews
            </span>
            <span className="font-medium text-foreground transition-colors group-hover:text-orange-600 dark:group-hover:text-orange-400">
              View menu →
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  )
}
