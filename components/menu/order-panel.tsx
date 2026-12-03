"use client"

import Link from "next/link"
import { useActionState } from "react"
import { CalendarDays, Info, MapPin, Send } from "lucide-react"

import { placeOrderAction } from "@/app/menu/[id]/actions"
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
import { Textarea } from "@/components/ui/textarea"
import { initialActionState } from "@/lib/action-state"
import { formatMenuPrice } from "@/lib/menu"
import { cn } from "@/lib/utils"

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="text-xs text-destructive">{message}</p>
}

function todayIso(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${now.getFullYear()}-${month}-${day}`
}

export type OrderPanelAccess =
  | { kind: "signed-out" }
  | { kind: "blocked" }
  | { kind: "wrong-role"; role: string }
  | { kind: "customer" }

/**
 * Order form on the menu item page. Signed-out visitors get a sign-in link,
 * vendors and admins get an explanation, customers get the real form.
 */
export function OrderPanel({
  itemId,
  itemName,
  price,
  access,
}: {
  itemId: string
  itemName: string
  price: number
  access: OrderPanelAccess
}) {
  const [state, formAction, pending] = useActionState(
    placeOrderAction.bind(null, itemId),
    initialActionState
  )

  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-orange-500/5">
        <CardTitle className="flex items-center justify-between gap-3">
          <span>Place an order</span>
          <span className="text-orange-600 dark:text-orange-400">
            {formatMenuPrice(price)}
          </span>
        </CardTitle>
        <CardDescription>
          Tell us when and where to deliver {itemName}.
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-6">
        {access.kind !== "customer" ? (
          <div className="flex items-start gap-3 rounded-lg border border-border/70 bg-muted/40 p-3.5 text-sm">
            <Info
              className="mt-0.5 size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <div className="space-y-2">
              <p className="font-medium">
                {access.kind === "signed-out"
                  ? "Sign in to order"
                  : access.kind === "blocked"
                    ? "Your account is blocked"
                    : "Orders are for customers"}
              </p>
              <p className="text-muted-foreground">
                {access.kind === "signed-out"
                  ? "You need a customer account before you can place an order."
                  : access.kind === "blocked"
                    ? "Contact PizzaHub support to restore your account."
                    : `This account is registered as ${access.role}, so it cannot order from the menu.`}
              </p>
              {access.kind === "signed-out" ? (
                <div className="flex flex-wrap gap-2 pt-1">
                  <Link
                    href={`/signin?next=${encodeURIComponent(`/menu/${itemId}`)}`}
                    className="inline-flex h-8 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/80"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/signup"
                    className="inline-flex h-8 items-center rounded-lg border px-3 text-sm font-medium hover:bg-muted"
                  >
                    Create account
                  </Link>
                </div>
              ) : null}
            </div>
          </div>
        ) : (
          <>
            {state.status === "error" && state.message ? (
              <p
                role="alert"
                className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
              >
                {state.message}
              </p>
            ) : null}

            <form action={formAction} className="space-y-4">
              <div className="space-y-2">
                <Label
                  htmlFor="deliveryDate"
                  className="flex items-center gap-1.5"
                >
                  <CalendarDays className="size-3.5" aria-hidden="true" />
                  Delivery date
                </Label>
                <Input
                  id="deliveryDate"
                  name="deliveryDate"
                  type="date"
                  min={todayIso()}
                  required
                  defaultValue={todayIso()}
                  aria-invalid={Boolean(state.fieldErrors?.deliveryDate)}
                />
                <FieldError message={state.fieldErrors?.deliveryDate} />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="deliveryAddress"
                  className="flex items-center gap-1.5"
                >
                  <MapPin className="size-3.5" aria-hidden="true" />
                  Delivery address
                </Label>
                <Textarea
                  id="deliveryAddress"
                  name="deliveryAddress"
                  placeholder="House 12, Road 4, Dhanmondi, Dhaka"
                  required
                  minLength={5}
                  maxLength={300}
                  rows={2}
                  aria-invalid={Boolean(state.fieldErrors?.deliveryAddress)}
                />
                <FieldError message={state.fieldErrors?.deliveryAddress} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Special instructions (optional)</Label>
                <Textarea
                  id="message"
                  name="message"
                  placeholder="Extra spicy, no onions, ring the doorbell…"
                  maxLength={500}
                  rows={2}
                  aria-invalid={Boolean(state.fieldErrors?.message)}
                />
                <FieldError message={state.fieldErrors?.message} />
              </div>

              <Button
                type="submit"
                disabled={pending}
                className={cn("w-full", pending && "opacity-80")}
              >
                <Send aria-hidden="true" />
                {pending ? "Placing your order…" : "Place order"}
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                The vendor confirms or rejects your order shortly after.
              </p>
            </form>
          </>
        )}
      </CardContent>
    </Card>
  )
}
