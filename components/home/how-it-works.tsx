"use client"

import { motion } from "framer-motion"
import { Bike, Flame, Search, type LucideIcon } from "lucide-react"

import { Stagger, fadeUp } from "@/components/shared/motion"
import { SectionHeading } from "@/components/shared/section-heading"

const steps: Array<{
  number: string
  icon: LucideIcon
  title: string
  description: string
}> = [
  {
    number: "01",
    icon: Search,
    title: "Pick your pizza",
    description:
      "Browse categories, compare toppings and build an order that speaks to your cravings.",
  },
  {
    number: "02",
    icon: Flame,
    title: "We fire it up",
    description:
      "Local kitchens stretch, top and bake every pizza fresh the moment your order lands.",
  },
  {
    number: "03",
    icon: Bike,
    title: "Track & devour",
    description:
      "Follow your delivery in real time, then dig in while the cheese is still stretching.",
  },
]

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden bg-neutral-950 py-20 text-white sm:py-24 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="absolute -top-40 left-1/2 size-[32rem] -translate-x-1/2 rounded-full bg-orange-500/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          align="center"
          eyebrow="How PizzaHub works"
          title={
            <>
              Three steps to{" "}
              <span className="text-orange-400">pizza night</span>
            </>
          }
          description="No queues, no guesswork. Just great pizza from kitchens near you, exactly when you want it."
          className="[&_h2]:text-white [&_p]:text-neutral-400"
        />

        <div className="relative mt-12 lg:mt-16">
          <div
            aria-hidden="true"
            className="absolute top-12 right-[16%] left-[16%] hidden border-t border-dashed border-white/15 md:block"
          />

          <Stagger className="relative grid gap-5 md:grid-cols-3 md:gap-6">
            {steps.map((step) => {
              const Icon = step.icon

              return (
                <motion.div
                  key={step.number}
                  variants={fadeUp}
                  className="group rounded-3xl border border-white/10 bg-white/5 p-7 backdrop-blur transition-colors duration-300 hover:border-orange-400/40 hover:bg-white/[0.07]"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex size-14 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-lg shadow-orange-500/20 transition-transform duration-300 group-hover:scale-105">
                      <Icon className="size-6" aria-hidden="true" />
                    </span>
                    <span className="text-4xl font-black tracking-tight text-white/10">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="mt-6 text-lg font-semibold tracking-tight">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-neutral-400">
                    {step.description}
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
