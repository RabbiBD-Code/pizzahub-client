"use client"

import Image from "next/image"
import {
  Check,
  Eye,
  EyeOff,
  MapPin,
  Store,
  Trash2,
  X,
} from "lucide-react"

import {
  deleteMenuItemAction,
  reviewMenuItemAction,
  setMenuItemActiveAction,
} from "@/app/(dashboard)/admin/menu/actions"
import { ConfirmDialog } from "@/components/dashboard/shared/confirm-dialog"
import { MenuItemStatusBadge } from "@/components/dashboard/shared/status-badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  formatMenuPrice,
  getMenuCategory,
  menuItemStatus,
  type MenuItem,
} from "@/lib/menu"
import { formatOrderDate } from "@/lib/orders"

export function MenuItemActions({ item }: { item: MenuItem }) {
  const status = menuItemStatus(item)
  const category = getMenuCategory(item.category)

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Dialog>
        <DialogTrigger render={<Button variant="outline" size="sm" />}>
          View
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Menu item details</DialogTitle>
            <DialogDescription>
              Submitted {formatOrderDate(item.createdAt)}
            </DialogDescription>
          </DialogHeader>

          <div className="relative aspect-[16/9] overflow-hidden rounded-lg bg-muted">
            <Image
              src={item.image}
              alt={item.name}
              fill
              sizes="(min-width: 640px) 28rem, 100vw"
              className="object-cover"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold">{item.name}</h3>
              <span className="font-semibold text-orange-600 dark:text-orange-400">
                {formatMenuPrice(item.price)}
              </span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {item.description || "No description provided."}
            </p>
          </div>

          <dl className="grid gap-2 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted-foreground">Status</dt>
              <dd>
                <MenuItemStatusBadge
                  status={status}
                  isActive={item.isActive !== false}
                />
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted-foreground">Category</dt>
              <dd className="font-medium">{category.label}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted-foreground">Vendor</dt>
              <dd className="flex items-center gap-1.5 text-right font-medium">
                <Store className="size-3.5" aria-hidden="true" />
                {item.vendorName || "Unassigned"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted-foreground">Location</dt>
              <dd className="flex items-center gap-1.5 text-right font-medium">
                <MapPin className="size-3.5" aria-hidden="true" />
                {item.location || "Not provided"}
              </dd>
            </div>
          </dl>
        </DialogContent>
      </Dialog>

      {status !== "approved" ? (
        <ConfirmDialog
          trigger={
            <Button size="sm">
              <Check aria-hidden="true" />
              Approve
            </Button>
          }
          title={`Publish ${item.name}?`}
          description="Approved items appear on the public menu when they are also active. Vendor plan limits are checked on the server."
          confirmLabel="Approve item"
          onConfirm={() => reviewMenuItemAction(item.id, "approved")}
        />
      ) : null}

      {status === "pending" ? (
        <ConfirmDialog
          trigger={
            <Button variant="destructive" size="sm">
              <X aria-hidden="true" />
              Reject
            </Button>
          }
          title={`Reject ${item.name}?`}
          description="The vendor will see the item as rejected and it will not be publicly orderable."
          confirmLabel="Reject item"
          destructive
          onConfirm={() => reviewMenuItemAction(item.id, "rejected")}
        />
      ) : null}

      {status === "approved" ? (
        <ConfirmDialog
          trigger={
            <Button variant="outline" size="sm">
              {item.isActive !== false ? (
                <EyeOff aria-hidden="true" />
              ) : (
                <Eye aria-hidden="true" />
              )}
              {item.isActive !== false ? "Unpublish" : "Publish"}
            </Button>
          }
          title={
            item.isActive !== false
              ? `Unpublish ${item.name}?`
              : `Publish ${item.name}?`
          }
          description={
            item.isActive !== false
              ? "It will be hidden from the public menu but kept in the vendor's records."
              : "It will appear on the public menu again. Vendor plan limits are checked on the server."
          }
          confirmLabel={
            item.isActive !== false ? "Unpublish item" : "Publish item"
          }
          destructive={item.isActive !== false}
          onConfirm={() =>
            setMenuItemActiveAction(item.id, item.isActive === false)
          }
        />
      ) : null}

      <ConfirmDialog
        trigger={
          <Button variant="destructive" size="sm">
            <Trash2 aria-hidden="true" />
            Delete
          </Button>
        }
        title={`Delete ${item.name}?`}
        description="This permanently removes the item from the database. This cannot be undone."
        confirmLabel="Delete item"
        destructive
        onConfirm={() => deleteMenuItemAction(item.id)}
      />
    </div>
  )
}
