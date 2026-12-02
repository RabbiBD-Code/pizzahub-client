import type { Metadata } from "next"

import { CategoriesSection } from "@/components/home/categories"
import { FeaturedMenuSection } from "@/components/home/featured-menu"
import { FinalCtaSection } from "@/components/home/final-cta"
import { Hero } from "@/components/home/hero"
import { HowItWorksSection } from "@/components/home/how-it-works"
import { WhyChooseSection } from "@/components/home/why-choose"
import { MotionRoot } from "@/components/shared/motion"

export const metadata: Metadata = {
  title: "Hot slices, big cravings",
  description:
    "Discover wood-fired pizza from local kitchens. Browse the menu, explore categories and get your next favourite slice delivered hot.",
}

export const revalidate = 60

export default function HomePage() {
  return (
    <MotionRoot>
      <main>
        <Hero />
        <FeaturedMenuSection />
        <CategoriesSection />
        <WhyChooseSection />
        <HowItWorksSection />
        <FinalCtaSection />
      </main>
    </MotionRoot>
  )
}
