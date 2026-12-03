"use client"

import { useActionState, useState } from "react"
import { Save, Trash2 } from "lucide-react"

import {
  deleteMenuItem,
  updateMenuItem,
} from "@/app/(dashboard)/vendor/menu/[id]/edit/actions"
import { ConfirmDialog } from "@/components/dashboard/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { initialActionState } from "@/lib/action-state"
import { compressInPlace } from "@/lib/image"
import { MENU_CATEGORIES, type MenuItem } from "@/lib/menu"
import { cn } from "@/lib/utils"

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="text-xs text-destructive">{message}</p>
}

/**
 * Edit form for one vendor-owned menu item. Approval status and featured
 * placement are deliberately absent: only an admin can change those.
 */
export function EditMenuItemForm({ item }: { item: MenuItem }) {
  const [state, formAction, pending] = useActionState(
    updateMenuItem.bind(null, item.id),
    initialActionState
  )

  // Tracked here so the value is always present in the FormData, whether the
  // switch is on or off.
  const [isActive, setIsActive] = useState(item.isActive !== false)

  // Shrink the photo in place so the upload does not exceed the API deadline.
  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    void compressInPlace(event.target)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <Card>
        <CardHeader>
          <CardTitle>Edit item</CardTitle>
          <CardDescription>
            Changes are saved immediately. Turning an item back on is subject to
            your plan&apos;s active item limit.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {state.status === "error" && state.message ? (
            <p
              role="alert"
              className="mb-5 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
            >
              {state.message}
            </p>
          ) : null}

          <form action={formAction} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="name">Item name</Label>
                <Input
                  id="name"
                  name="name"
                  defaultValue={item.name}
                  required
                  maxLength={80}
                  aria-invalid={Boolean(state.fieldErrors?.name)}
                />
                <FieldError message={state.fieldErrors?.name} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <select
                  id="category"
                  name="category"
                  required
                  defaultValue={item.category}
                  className={cn(
                    "h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm transition-colors outline-none",
                    "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                    "dark:bg-input/30"
                  )}
                  aria-invalid={Boolean(state.fieldErrors?.category)}
                >
                  {MENU_CATEGORIES.map((category) => (
                    <option key={category.slug} value={category.slug}>
                      {category.label}
                    </option>
                  ))}
                </select>
                <FieldError message={state.fieldErrors?.category} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Price (৳)</Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={100000}
                  step={1}
                  defaultValue={item.price}
                  required
                  aria-invalid={Boolean(state.fieldErrors?.price)}
                />
                <FieldError message={state.fieldErrors?.price} />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  defaultValue={item.description}
                  required
                  minLength={10}
                  maxLength={600}
                  rows={4}
                  aria-invalid={Boolean(state.fieldErrors?.description)}
                />
                <FieldError message={state.fieldErrors?.description} />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="location">Location (area / city)</Label>
                <Input
                  id="location"
                  name="location"
                  defaultValue={item.location ?? ""}
                  required
                  maxLength={120}
                  aria-invalid={Boolean(state.fieldErrors?.location)}
                />
                <FieldError message={state.fieldErrors?.location} />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="image">Replace image (optional)</Label>
                <Input
                  id="image"
                  name="image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="h-auto py-2 file:mr-3"
                  onChange={handleImageChange}
                />
                <p className="text-xs text-muted-foreground">
                  Leave empty to keep the current image. New files are uploaded
                  to ImgBB and the hosted URL is saved with the item.
                </p>
                <FieldError message={state.fieldErrors?.image} />
              </div>

              <div className="flex items-center justify-between rounded-lg border border-border/70 bg-muted/30 p-3 sm:col-span-2">
                <div>
                  <p className="text-sm font-medium">Visible on the menu</p>
                  <p className="text-xs text-muted-foreground">
                    Unpublishing hides the item from customers without deleting
                    it.
                  </p>
                </div>
                <Switch
                  checked={isActive}
                  onCheckedChange={setIsActive}
                  aria-label="Visible on the menu"
                />
                <input
                  type="hidden"
                  name="isActive"
                  value={isActive ? "true" : "false"}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={pending}>
                <Save aria-hidden="true" />
                {pending ? "Saving…" : "Save changes"}
              </Button>

              <ConfirmDialog
                trigger={
                  <Button
                    type="button"
                    variant="destructive"
                    disabled={pending}
                  >
                    <Trash2 aria-hidden="true" />
                    Delete item
                  </Button>
                }
                title={`Delete ${item.name}?`}
                description="This permanently removes the item and its reviews. It cannot be undone."
                confirmLabel="Delete permanently"
                destructive
                onConfirm={() => deleteMenuItem(item.id)}
              />
            </div>
          </form>
        </CardContent>
      </Card>

      <aside className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Review status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              Editing an approved item keeps it approved. Editing a pending or
              rejected item does not change its review status.
            </p>
            <p>
              <span className="font-medium text-foreground">Image:</span>{" "}
              {item.image ? "currently set" : "missing"}
            </p>
          </CardContent>
        </Card>
      </aside>
    </div>
  )
}
