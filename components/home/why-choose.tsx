"use client"

import Image from "next/image"
import { motion } from "framer-motion"
import { Flame, Leaf, ShieldCheck, Timer, type LucideIcon } from "lucide-react"

import { Reveal, Stagger, fadeUp } from "@/components/shared/motion"
import { SectionHeading } from "@/components/shared/section-heading"

const features: Array<{
  icon: LucideIcon
  title: string
  description: string
}> = [
  {
    icon: Flame,
    title: "Wood-fired flavour",
    description:
      "Stone decks, high heat and a blistered crust that only a proper pizza oven can give you.",
  },
  {
    icon: Leaf,
    title: "Fresh, honest ingredients",
    description:
      "Dough made daily, whole-milk mozzarella and produce sourced from local growers.",
  },
  {
    icon: Timer,
    title: "Fast, tracked delivery",
    description:
      "Watch your order move from the oven to your door, with insulated bags keeping it hot.",
  },
  {
    icon: ShieldCheck,
    title: "Simple, secure checkout",
    description:
      "Saved favourites, clear pricing and safe payments so ordering never gets in the way.",
  },
]

export function WhyChooseSection() {
  return (
    <section className="relative overflow-hidden py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal>
            <SectionHeading
              eyebrow="Why PizzaHub"
              title={
                <>
                  More than a pizza.
                  <br />
                  It&apos;s a ritual.
                </>
              }
              description="We sweat the details — the dough, the fire, the delivery bag — so all you have to do is decide which slice is yours."
            />

            <div className="relative mt-9 aspect-[4/3] overflow-hidden rounded-3xl border border-border/60 shadow-xl shadow-orange-950/5">
              <Image
                src="/images/menu/pesto-chicken.jpg"
                alt="A pizza being finished with fresh toppings"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/0 to-black/0" />

              <div className="absolute bottom-4 left-4 rounded-2xl bg-white/95 px-4 py-3 text-neutral-900 shadow-lg backdrop-blur">
                <p className="text-2xl font-black tracking-tight">30 min</p>
                <p className="text-xs font-medium text-neutral-600">
                  average oven-to-door
                </p>
              </div>
            </div>
          </Reveal>

          <Stagger className="grid gap-4 sm:grid-cols-2">
            {features.map((feature) => {
              const Icon = feature.icon

              return (
                <motion.div
                  key={feature.title}
                  variants={fadeUp}
                  className="group rounded-3xl border border-border/70 bg-card p-6 shadow-sm transition-colors duration-300 hover:border-orange-500/40"
                >
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-600 transition-transform duration-300 group-hover:scale-110 dark:bg-orange-500/15 dark:text-orange-400">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold tracking-tight">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {feature.description}
                  </p>
                </motion.div>
              )
            })}
          </Stagger>
        </div>
      </div>
    </section>
  )
}
