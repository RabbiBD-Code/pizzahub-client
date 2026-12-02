"use client"

import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowRight, Clock3, Flame, Star } from "lucide-react"

import {
  FloatingElement,
  fadeUp,
  staggerContainer,
} from "@/components/shared/motion"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const stats = [
  { value: "30 min", label: "Average delivery" },
  { value: "4.9/5", label: "Loved by locals" },
  { value: "6", label: "Ways to feast" },
] as const

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-neutral-950 text-white">
      <motion.div
        initial={{ scale: 1.06 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.6, ease: "easeOut" }}
        className="absolute inset-0"
      >
        <Image
          src="/images/hero-pizza.jpg"
          alt="A freshly baked wood-fired pizza on a rustic table"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      </motion.div>

      <div className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-950/85 to-neutral-950/25" />
      <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/10 to-neutral-950/50" />
      <div className="absolute inset-0 bg-neutral-950/30 sm:bg-transparent" />
      <div className="absolute -top-32 -right-24 size-96 rounded-full bg-orange-500/20 blur-3xl" />

      <div className="relative mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-7xl flex-col justify-center px-4 py-24 sm:px-6 sm:py-28 lg:px-8">
        <motion.div
          initial="hidden"
          animate="show"
          variants={staggerContainer}
          className="max-w-2xl"
        >
          <motion.div variants={fadeUp}>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-[0.7rem] font-semibold tracking-[0.2em] text-orange-200 uppercase backdrop-blur">
              <Flame className="size-3.5" aria-hidden="true" />
              Fresh out of the oven
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="mt-6 text-5xl leading-[0.95] font-black tracking-tight text-balance sm:text-6xl lg:text-7xl"
          >
            Hot slices.
            <span className="mt-1 block bg-gradient-to-r from-orange-300 via-amber-300 to-yellow-200 bg-clip-text text-transparent">
              Big cravings.
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mt-6 max-w-xl text-base leading-7 text-neutral-300 sm:text-lg sm:leading-8"
          >
            Hand-stretched dough, wood-fired crusts and toppings piled high.
            Discover local pizzerias and get your next favourite slice delivered
            while it&apos;s still bubbling.
          </motion.p>

          <motion.div
            variants={fadeUp}
            className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <Link
              href="/menu"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-12 rounded-full bg-orange-500 px-7 text-base font-semibold text-white shadow-lg shadow-orange-500/25 hover:bg-orange-400"
              )}
            >
              Explore Menu
              <ArrowRight aria-hidden="true" />
            </Link>
            <Link
              href="#how-it-works"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-12 rounded-full border-white/25 bg-white/5 px-7 text-base font-semibold text-white backdrop-blur hover:bg-white/15 hover:text-white"
              )}
            >
              How it works
            </Link>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-neutral-300"
          >
            <span className="inline-flex items-center gap-1 text-amber-300">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  className="size-4 fill-current"
                  aria-hidden="true"
                />
              ))}
            </span>
            <span>Rated 4.9 by 2,400+ pizza lovers</span>
          </motion.div>

          <motion.dl
            variants={fadeUp}
            className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-7"
          >
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col">
                <dt className="order-2 mt-1 text-xs text-neutral-400">
                  {stat.label}
                </dt>
                <dd className="order-1 text-xl font-bold text-white sm:text-2xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        <div className="pointer-events-none absolute right-6 bottom-14 hidden w-64 lg:block xl:right-10">
          <FloatingElement>
            <div className="rounded-3xl border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-full bg-orange-500 text-white">
                  <Clock3 className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold">Oven to door</p>
                  <p className="text-xs text-neutral-300">
                    in about 30 minutes
                  </p>
                </div>
              </div>
              <div className="mt-4 h-px bg-white/10" />
              <p className="mt-4 text-xs leading-5 text-neutral-300">
                Track every slice from the kitchen to your doorstep.
              </p>
            </div>
          </FloatingElement>
        </div>
      </div>
    </section>
  )
}
