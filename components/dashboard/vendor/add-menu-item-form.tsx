"use client"

import Link from "next/link"
import { useActionState } from "react"
import { ImagePlus, Lock, UploadCloud } from "lucide-react"

import { createMenuItem } from "@/app/(dashboard)/vendor/menu/new/actions"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { initialActionState } from "@/lib/action-state"
import { compressInPlace } from "@/lib/image"
import { MENU_CATEGORIES } from "@/lib/menu"
import { formatActiveItemLimit } from "@/lib/subscription"
import type { SubscriptionPlan } from "@/lib/types/type"
import { cn } from "@/lib/utils"

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="text-xs text-destructive">{message}</p>
}

export function AddMenuItemForm({
  plan,
  activeItems,
  activeLimit,
}: {
  plan: SubscriptionPlan
  activeItems: number
  activeLimit: number
}) {
  const [state, formAction, pending] = useActionState(
    createMenuItem,
    initialActionState
  )

  const atLimit = Number.isFinite(activeLimit) && activeItems >= activeLimit

  // Shrink the photo in place so the upload does not exceed the API deadline.
  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    void compressInPlace(event.target)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <Card>
        <CardHeader>
          <CardTitle>New menu item</CardTitle>
          <CardDescription>
            Submissions are reviewed by an administrator before they appear on
            the public menu.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {atLimit ? (
            <div
              role="alert"
              className="mb-5 flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-300"
            >
              <Lock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-medium">
                  Your {plan} plan is at its active item limit.
                </p>
                <p className="mt-0.5 text-xs">
                  Upgrade to Premium for unlimited active items.
                </p>
                <Link
                  href="/vendor/subscription"
                  className="mt-2 inline-flex text-xs font-semibold underline underline-offset-4"
                >
                  View plans
                </Link>
              </div>
            </div>
          ) : null}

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
                  placeholder="Smoky BBQ Chicken"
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
                  defaultValue=""
                  className={cn(
                    "h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm transition-colors outline-none",
                    "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                    "dark:bg-input/30"
                  )}
                  aria-invalid={Boolean(state.fieldErrors?.category)}
                >
                  <option value="" disabled>
                    Choose a category
                  </option>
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
                  placeholder="749"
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
                  placeholder="What makes this item special? Include the key toppings or ingredients."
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
                  placeholder="Dhanmondi, Dhaka"
                  required
                  maxLength={120}
                  aria-invalid={Boolean(state.fieldErrors?.location)}
                />
                <FieldError message={state.fieldErrors?.location} />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="image">Item image</Label>
                <Input
                  id="image"
                  name="image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  required
                  className="h-auto py-2 file:mr-3"
                  aria-invalid={Boolean(state.fieldErrors?.image)}
                  onChange={handleImageChange}
                />
                <p className="text-xs text-muted-foreground">
                  JPG, PNG, WEBP or GIF up to 5 MB. The image is uploaded to
                  ImgBB and the hosted URL is saved with the item.
                </p>
                <FieldError message={state.fieldErrors?.image} />
              </div>
            </div>

            <Button type="submit" disabled={pending || atLimit}>
              <UploadCloud aria-hidden="true" />
              {pending ? "Uploading & saving…" : "Submit for review"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <aside className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <ImagePlus className="size-4" aria-hidden="true" />
              How submissions work
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              Items are saved as{" "}
              <strong className="text-foreground">Pending</strong> with your
              vendor ID attached. Customers only see approved, active items.
            </p>
            <p>
              Your {plan} plan allows{" "}
              <strong className="text-foreground">
                {formatActiveItemLimit(plan)}
              </strong>{" "}
              active items. You are using {activeItems}.
            </p>
          </CardContent>
        </Card>

        <Link
          href="/vendor/menu"
          className={cn(buttonVariants({ variant: "outline" }), "w-full")}
        >
          Back to my menu
        </Link>
      </aside>
    </div>
  )
}
