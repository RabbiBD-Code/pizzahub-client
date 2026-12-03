import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { notFound } from "next/navigation"

import { EditMenuItemForm } from "@/components/dashboard/vendor/edit-menu-item-form"
import { DashboardPageHeader } from "@/components/dashboard/shared/page-header"
import { buttonVariants } from "@/components/ui/button"
import { requireRole } from "@/lib/auth-guard"
import { getMenuItemById } from "@/lib/menu-queries"

type EditMenuItemPageProps = {
  params: Promise<{ id: string }>
}

export default async function EditMenuItemPage({
  params,
}: EditMenuItemPageProps) {
  // Vendors only; a customer hitting this URL is sent to their own workspace.
  const user = await requireRole("vendor")
  const { id } = await params

  // The API scopes the read to the caller, so somebody else's item 404s here.
  const item = await getMenuItemById(id)

  if (!item || item.vendorId !== user.id) notFound()

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Vendor workspace"
        title={`Edit ${item.name}`}
        description="Update the details customers see on the public menu."
        actions={
          <Link
            href="/vendor/menu"
            className={buttonVariants({ variant: "outline" })}
          >
            <ArrowLeft aria-hidden="true" />
            Back to my menu
          </Link>
        }
      />

      <EditMenuItemForm item={item} />
    </div>
  )
}
