"use client"

import Link from "next/link"
import { Pencil, Trash2 } from "lucide-react"

import { deleteMenuItem } from "@/app/(dashboard)/vendor/menu/[id]/edit/actions"
import { ConfirmDialog } from "@/components/dashboard/shared/confirm-dialog"
import { Button, buttonVariants } from "@/components/ui/button"

/** Edit link plus a confirmed delete for one vendor-owned menu item. */
export function VendorMenuItemActions({
  item,
}: {
  item: { id: string; name: string }
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        href={`/vendor/menu/${item.id}/edit`}
        className={buttonVariants({ variant: "outline", size: "sm" })}
      >
        <Pencil aria-hidden="true" />
        Edit
      </Link>

      <ConfirmDialog
        trigger={
          <Button variant="destructive" size="sm">
            <Trash2 aria-hidden="true" />
            Delete
          </Button>
        }
        title={`Delete ${item.name}?`}
        description="This permanently removes the item and its reviews. It cannot be undone."
        confirmLabel="Delete permanently"
        destructive
        onConfirm={() => deleteMenuItem(item.id)}
      />
    </div>
  )
}
