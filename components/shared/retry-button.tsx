"use client"

import { useRouter } from "next/navigation"
import { useTransition } from "react"
import { RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"

export function RetryButton({ label = "Try again" }: { label?: string }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  return (
    <Button
      type="button"
      variant="outline"
      className="h-10 rounded-full px-5"
      disabled={isPending}
      onClick={() => startTransition(() => router.refresh())}
    >
      <RefreshCw
        className={isPending ? "animate-spin" : undefined}
        aria-hidden="true"
      />
      {isPending ? "Refreshing..." : label}
    </Button>
  )
}
