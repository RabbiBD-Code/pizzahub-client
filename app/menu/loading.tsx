import { MenuGridSkeleton } from "@/components/menu/menu-skeleton"
import { Skeleton } from "@/components/ui/skeleton"

export default function MenuLoading() {
  return (
    <main>
      <section className="border-b border-border/60 bg-muted/30 pt-14 pb-10 sm:pt-16 lg:pt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-4 h-11 w-full max-w-2xl" />
          <Skeleton className="mt-3 h-11 w-2/3 max-w-xl" />
          <Skeleton className="mt-5 h-5 w-full max-w-xl" />
          <Skeleton className="mt-2 h-5 w-4/5 max-w-lg" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <Skeleton className="h-5 w-36" />
        <div className="mt-4 flex gap-2 overflow-hidden">
          {Array.from({ length: 7 }).map((_, index) => (
            <Skeleton key={index} className="h-9 w-24 shrink-0 rounded-full" />
          ))}
        </div>

        <div className="mt-6 border-b border-border/60 pb-5">
          <Skeleton className="h-6 w-56" />
          <Skeleton className="mt-2 h-4 w-28" />
        </div>

        <MenuGridSkeleton className="mt-8" />
      </section>
    </main>
  )
}
