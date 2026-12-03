"use client"

import { useActionState, useState } from "react"
import { MessageSquare, Star } from "lucide-react"

import { submitReviewAction } from "@/app/menu/[id]/actions"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { ActionState } from "@/lib/action-state"
import type { MenuItemReview } from "@/lib/menu"
import type { OrderPanelAccess } from "@/components/menu/order-panel"
import { cn } from "@/lib/utils"

function formatReviewDate(value: string | null): string {
  if (!value) return ""
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ""
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      aria-label={`${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          aria-hidden="true"
          className={cn(
            "size-4",
            star <= value
              ? "fill-amber-400 text-amber-400"
              : "fill-muted text-muted"
          )}
        />
      ))}
    </span>
  )
}

/** Rating summary + the review list + the form customers submit reviews with. */
export function ReviewPanel({
  itemId,
  rating,
  reviewCount,
  reviews,
  access,
}: {
  itemId: string
  rating: number
  reviewCount: number
  reviews: MenuItemReview[]
  access: OrderPanelAccess
}) {
  const [state, formAction, pending] = useActionState(
    submitReviewAction.bind(null, itemId),
    { status: "idle" } as ActionState
  )
  const [chosen, setChosen] = useState(0)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="size-4" aria-hidden="true" />
          Reviews
        </CardTitle>
        <CardDescription>
          {reviewCount === 0
            ? "Be the first to tell other customers what you think."
            : `${reviewCount} ${reviewCount === 1 ? "review" : "reviews"} · ${rating.toFixed(1)} average`}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {access.kind === "customer" ? (
          <div className="rounded-xl border border-border/70 bg-muted/30 p-4">
            <p className="text-sm font-medium">
              How was {reviewCount > 0 ? "your experience" : "this item"}?
            </p>

            {state.status === "success" && state.message ? (
              <p
                role="status"
                className="mt-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-800 dark:text-emerald-300"
              >
                {state.message}
              </p>
            ) : null}

            {state.status === "error" && state.message ? (
              <p
                role="alert"
                className="mt-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                {state.message}
              </p>
            ) : null}

            <form action={formAction} className="mt-3 space-y-3">
              <fieldset>
                <legend className="text-xs font-medium text-muted-foreground">
                  Your rating
                </legend>
                <div className="mt-1.5 flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      aria-label={`${star} star${star > 1 ? "s" : ""}`}
                      aria-pressed={chosen === star}
                      onClick={() => setChosen(star)}
                      className="rounded p-0.5 transition-transform hover:scale-110"
                    >
                      <Star
                        className={cn(
                          "size-6",
                          star <= chosen
                            ? "fill-amber-400 text-amber-400"
                            : "fill-muted text-muted-foreground"
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
                <input type="hidden" name="rating" value={chosen} />
                {chosen === 0 ? (
                  <p className="mt-1 text-xs text-destructive">
                    Choose a rating between 1 and 5.
                  </p>
                ) : null}
              </fieldset>

              <div className="space-y-1.5">
                <Label htmlFor="review-comment">Your review</Label>
                <Textarea
                  id="review-comment"
                  name="comment"
                  placeholder="What did you love? Anything we should improve?"
                  maxLength={500}
                  rows={3}
                  aria-invalid={Boolean(state.fieldErrors?.comment)}
                />
                {state.fieldErrors?.comment ? (
                  <p className="text-xs text-destructive">
                    {state.fieldErrors.comment}
                  </p>
                ) : null}
              </div>

              <Button
                type="submit"
                size="sm"
                disabled={pending || chosen === 0}
              >
                {pending ? "Saving…" : "Submit review"}
              </Button>
            </form>
          </div>
        ) : (
          <p className="rounded-xl border border-border/70 bg-muted/30 p-3.5 text-sm text-muted-foreground">
            {access.kind === "signed-out"
              ? "Sign in with a customer account to leave a review."
              : "Only customer accounts can leave reviews."}
          </p>
        )}

        {reviews.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No reviews yet. Your feedback helps other customers decide.
          </p>
        ) : (
          <ul className="space-y-4">
            {reviews.map((review) => (
              <li
                key={`${review.customerId}-${review.createdAt ?? review.rating}`}
                className="flex gap-3 border-t border-border/60 pt-4 first:border-t-0 first:pt-0"
              >
                <Avatar className="size-9">
                  <AvatarImage
                    src={review.customerImage}
                    alt={review.customerName}
                  />
                  <AvatarFallback>
                    {review.customerName.slice(0, 1).toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    <p className="truncate text-sm font-medium">
                      {review.customerName}
                    </p>
                    <time className="text-xs text-muted-foreground">
                      {formatReviewDate(review.createdAt)}
                    </time>
                  </div>

                  <div className="mt-1">
                    <Stars value={review.rating} />
                  </div>

                  {review.comment ? (
                    <p className="mt-1.5 text-sm leading-6 break-words text-muted-foreground">
                      {review.comment}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
