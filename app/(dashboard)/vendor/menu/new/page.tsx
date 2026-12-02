import { AddMenuItemForm } from "@/components/dashboard/vendor/add-menu-item-form"
import { DashboardPageHeader } from "@/components/dashboard/shared/page-header"
import { requireRole } from "@/lib/auth-guard"
import { getVendorPlanUsage } from "@/lib/plan-limits"

export default async function NewVendorMenuItemPage() {
  const user = await requireRole("vendor")
  const planUsage = await getVendorPlanUsage(user.id)

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Vendor workspace"
        title="Add a menu item"
        description="Tell customers what you are serving. Every submission is reviewed before it goes live."
      />

      <AddMenuItemForm
        plan={planUsage.plan}
        activeItems={planUsage.activeItems}
        activeLimit={planUsage.activeLimit}
      />
    </div>
  )
}
