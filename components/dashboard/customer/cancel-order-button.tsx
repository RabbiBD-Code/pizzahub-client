"use client"

import { Ban } from "lucide-react"

import { ConfirmDialog } from "@/components/dashboard/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { cancelOrderAction } from "@/app/(dashboard)/customer/orders/actions"

export function CancelOrderButton({
  orderId,
  itemName,
}: {
  orderId: string
  itemName: string
}) {
  return (
    <ConfirmDialog
      trigger={
        <Button variant="outline" size="sm">
          <Ban aria-hidden="true" />
          Cancel order
        </Button>
      }
      title="Cancel this order?"
      description={`${itemName} will be cancelled. Only pending orders can be cancelled, and this cannot be undone.`}
      confirmLabel="Cancel order"
      destructive
      onConfirm={() => cancelOrderAction(orderId)}
    />
  )
}
