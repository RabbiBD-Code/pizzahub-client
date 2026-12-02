import type { ReactNode } from "react"

import DashboardSidebar from "@/components/dashboard/shared/DashboardSidebar"
import { requireDashboardUser } from "@/lib/auth-guard"

const DashboardLayout = async ({ children }: { children: ReactNode }) => {
  // One server-side gate for every dashboard route, including blocked users.
  const user = await requireDashboardUser()

  return <DashboardSidebar user={user}>{children}</DashboardSidebar>
}

export default DashboardLayout
