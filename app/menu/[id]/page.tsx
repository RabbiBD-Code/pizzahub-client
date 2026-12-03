import Image from "next/image"
import Link from "next/link"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  Clock,
  Flame,
  Leaf,
  MapPin,
  Star,
  UtensilsCrossed,
} from "lucide-react"

import {
  OrderPanel,
  type OrderPanelAccess,
} from "@/components/menu/order-panel"
import { ReviewPanel } from "@/components/menu/review-panel"
import { Badge } from "@/components/ui/badge"
import { getDashboardUser } from "@/lib/auth-guard"
import { formatMenuPrice, getMenuCategory, type MenuItem } from "@/lib/menu"
import { getPublicMenuItemById } from "@/lib/menu-queries"
import { cn } from "@/lib/utils"

type MenuItemPageProps = {
  params: Promise<{ id: string }>
}

export async function generateMetadata({
  params,
}: MenuItemPageProps): Promise<Metadata> {
  const { id } = await params
  const item = await getPublicMenuItemById(id).catch(() => null)

  if (!item) return { title: "Menu item" }

  return {
    title: `${item.name} | PizzaHub`,
    description: item.description,
  }
}

async function resolveAccess(): Promise<OrderPanelAccess> {
  const user = await getDashboardUser()

  if (!user) return { kind: "signed-out" }
  if (user.isBlocked) return { kind: "blocked" }
  if (user.role !== "customer") return { kind: "wrong-role", role: user.role }

  return { kind: "customer" }
}

function toStars(value: number) {
  return (
    <span
      className="inline-flex items-center gap-0.5"
      aria-label={`${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          aria-hidden="true"
          className={cn(
            "size-4",
            star <= Math.round(value)
              ? "fill-amber-400 text-amber-400"
              : "fill-muted text-muted"
          )}
        />
      ))}
    </span>
  )
}

export default async function MenuItemPage({ params }: MenuItemPageProps) {
  const { id } = await params

  const item: MenuItem | null = await getPublicMenuItemById(id)
  if (!item) notFound()

  const category = getMenuCategory(item.category)
  const access = await resolveAccess()

  const reviews = item.reviews ?? []

  return (
    <main>
      <section className="border-b border-border/60 bg-muted/30 pt-10 pb-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/menu"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to the menu
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div className="space-y-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border/70 bg-muted">
              <Image
                src={item.image}
                alt={item.name}
                fill
                priority
                sizes="(min-width: 1024px) 58vw, 100vw"
                className="object-cover"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="border-transparent bg-orange-600 text-white hover:bg-orange-600">
                  {category.label}
                </Badge>
                {item.isVegetarian ? (
                  <Badge
                    variant="outline"
                    className="border-emerald-500/30 text-emerald-700 dark:text-emerald-400"
                  >
                    <Leaf className="size-3" aria-hidden="true" />
                    Vegetarian
                  </Badge>
                ) : null}
                {item.isSpicy ? (
                  <Badge
                    variant="outline"
                    className="border-red-500/30 text-red-700 dark:text-red-400"
                  >
                    <Flame className="size-3" aria-hidden="true" />
                    Spicy
                  </Badge>
                ) : null}
              </div>

              <h1 className="mt-3 text-3xl font-black tracking-tight text-balance sm:text-4xl">
                {item.name}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  {toStars(item.rating)}
                  <span className="font-medium text-foreground">
                    {item.rating.toFixed(1)}
                  </span>
                  <span>({item.reviewCount})</span>
                </span>

                <span className="flex items-center gap-1.5">
                  <Clock className="size-4" aria-hidden="true" />
                  {item.prepTimeMinutes} min prep
                </span>

                {item.location ? (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="size-4" aria-hidden="true" />
                    {item.location}
                  </span>
                ) : null}

                {item.vendorName ? (
                  <span className="flex items-center gap-1.5">
                    <UtensilsCrossed className="size-4" aria-hidden="true" />
                    {item.vendorName}
                  </span>
                ) : null}
              </div>

              <p className="mt-5 text-base leading-7 text-muted-foreground">
                {item.description}
              </p>

              <p className="mt-5 text-2xl font-black text-orange-600 dark:text-orange-400">
                {formatMenuPrice(item.price)}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <OrderPanel
              itemId={item.id}
              itemName={item.name}
              price={item.price}
              access={access}
            />

            <ReviewPanel
              itemId={item.id}
              rating={item.rating}
              reviewCount={item.reviewCount}
              reviews={reviews}
              access={access}
            />
          </div>
        </div>
      </section>
    </main>
  )
}
