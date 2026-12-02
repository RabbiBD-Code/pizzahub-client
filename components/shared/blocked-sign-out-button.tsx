"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { LogOut } from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"

export function BlockedSignOutButton() {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  async function handleSignOut() {
    setPending(true)

    try {
      await authClient.signOut()
      router.push("/signin")
      router.refresh()
    } catch (error) {
      console.error("Sign out failed:", error)
      setPending(false)
    }
  }

  return (
    <Button onClick={handleSignOut} disabled={pending}>
      <LogOut aria-hidden="true" />
      {pending ? "Signing out…" : "Sign out"}
    </Button>
  )
}
