"use server"

import { revalidatePath } from "next/cache"

import type { ActionResult } from "@/lib/action-state"
import { guardRole } from "@/lib/auth-guard"
import { getAdminUserById, setUserBlocked } from "@/lib/users-queries"

export async function setUserBlockedAction(
  userId: string,
  blocked: boolean
): Promise<ActionResult> {
  const guard = await guardRole("admin")
  if (!guard.ok) {
    return { ok: false, message: guard.message }
  }

  if (!userId) {
    return { ok: false, message: "User not found." }
  }

  if (userId === guard.user.id) {
    return { ok: false, message: "You cannot change your own account status." }
  }

  const target = await getAdminUserById(userId)
  if (!target) {
    return { ok: false, message: "User not found." }
  }

  if (target.role === "admin") {
    return {
      ok: false,
      message: "Administrator accounts cannot be blocked.",
    }
  }

  const updated = await setUserBlocked(userId, blocked)
  if (!updated) {
    return { ok: false, message: "The user could not be updated." }
  }

  revalidatePath("/admin/users")

  return {
    ok: true,
    message: blocked ? `${target.name} has been blocked.` : `${target.name} has been unblocked.`,
  }
}
