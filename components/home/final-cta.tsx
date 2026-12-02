import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Pizza } from "lucide-react"

import { Reveal } from "@/components/shared/motion"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function FinalCtaSection() {
  return (
    <section className="bg-background py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[2.5rem] bg-neutral-950 px-6 py-16 text-center text-white shadow-2xl shadow-orange-950/20 sm:px-12 sm:py-20 lg:px-16">
            <Image
              src="/images/menu/hot-honey-pepperoni.jpg"
              alt=""
              fill
              sizes="(min-width: 1280px) 1216px, 100vw"
              className="object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-950/80 to-neutral-950/40" />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-[0.7rem] font-semibold tracking-[0.2em] text-orange-200 uppercase backdrop-blur">
                <Pizza className="size-3.5" aria-hidden="true" />
                Still hungry?
              </span>

              <h2 className="mx-auto mt-5 max-w-3xl text-4xl font-black tracking-tight text-balance sm:text-5xl">
                Your next favourite slice is one click away.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-neutral-300">
                Explore the full menu, discover a new local favourite, and get
                dinner sorted in minutes.
              </p>

              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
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
                  href="/signup"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-12 rounded-full border-white/25 bg-white/5 px-7 text-base font-semibold text-white backdrop-blur hover:bg-white/15 hover:text-white"
                  )}
                >
                  Create an account
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
