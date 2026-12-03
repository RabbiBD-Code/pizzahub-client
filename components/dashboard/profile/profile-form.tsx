"use client"

import { useActionState, useState } from "react"
import { Save, UserRound } from "lucide-react"

import { updateProfileAction } from "@/app/(dashboard)/profile/actions"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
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
import { compressInPlace } from "@/lib/image"
import type { ProfileDetails } from "@/lib/users-queries"

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="text-xs text-destructive">{message}</p>
}

/**
 * Editable profile form. Only the safe fields are here: the API ignores
 * role, plan, block state and password even if they were submitted.
 */
export function ProfileForm({ profile }: { profile: ProfileDetails }) {
  const [state, formAction, pending] = useActionState(
    updateProfileAction,
    initialActionState
  )

  const [preview, setPreview] = useState<string | null>(null)

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.target
    const file = input.files?.[0]

    if (!file) {
      setPreview(null)
      return
    }

    // Shrink first, then preview the exact bytes the form will submit.
    void compressInPlace(input).then((chosen) => {
      const ready = chosen ?? input.files?.[0] ?? file
      const reader = new FileReader()
      reader.onload = () => setPreview(String(reader.result))
      reader.readAsDataURL(ready)
    })
  }

  const isVendor = profile.role === "vendor"

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <Card>
        <CardHeader>
          <CardTitle>Edit profile</CardTitle>
          <CardDescription>
            Change how you appear across PizzaHub. Your email stays the same so
            we can still reach you about orders.
          </CardDescription>
        </CardHeader>

        <CardContent>
          {state.status === "success" && state.message ? (
            <p
              role="status"
              className="mb-5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-sm text-emerald-800 dark:text-emerald-300"
            >
              {state.message}
            </p>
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
                <Label htmlFor="name">Full name</Label>
                <Input
                  id="name"
                  name="name"
                  defaultValue={profile.name}
                  required
                  minLength={2}
                  maxLength={80}
                  aria-invalid={Boolean(state.fieldErrors?.name)}
                />
                <FieldError message={state.fieldErrors?.name} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  name="email"
                  value={profile.email}
                  readOnly
                  disabled
                  aria-describedby="email-help"
                />
                <p id="email-help" className="text-xs text-muted-foreground">
                  Contact support to change your email.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone (optional)</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  defaultValue={profile.phone}
                  placeholder="+880 1700-000000"
                  maxLength={30}
                  aria-invalid={Boolean(state.fieldErrors?.phone)}
                />
                <FieldError message={state.fieldErrors?.phone} />
              </div>

              {isVendor ? (
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="businessName">Restaurant name</Label>
                  <Input
                    id="businessName"
                    name="businessName"
                    defaultValue={profile.businessName}
                    placeholder="Woodfire Kitchen"
                    maxLength={120}
                    aria-invalid={Boolean(state.fieldErrors?.businessName)}
                  />
                  <FieldError message={state.fieldErrors?.businessName} />
                </div>
              ) : null}

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="address">Default delivery address</Label>
                <Textarea
                  id="address"
                  name="address"
                  defaultValue={profile.address}
                  placeholder="House 12, Road 4, Dhanmondi, Dhaka"
                  maxLength={300}
                  rows={2}
                  aria-invalid={Boolean(state.fieldErrors?.address)}
                />
                <FieldError message={state.fieldErrors?.address} />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="image">Profile photo (optional)</Label>
                <Input
                  id="image"
                  name="image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="h-auto py-2 file:mr-3"
                  onChange={handleFileChange}
                />
                <p className="text-xs text-muted-foreground">
                  Leave empty to keep your current photo. New photos are
                  uploaded to ImgBB and the hosted URL is saved.
                </p>
                <FieldError message={state.fieldErrors?.image} />
              </div>
            </div>

            <Button type="submit" disabled={pending}>
              <Save aria-hidden="true" />
              {pending ? "Saving…" : "Save changes"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <aside className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Preview</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-4">
            <Avatar size="lg">
              {preview || profile.image ? (
                <AvatarImage
                  src={preview ?? profile.image}
                  alt={profile.name || "Profile photo"}
                />
              ) : null}
              <AvatarFallback>
                {profile.name ? (
                  profile.name.slice(0, 1).toUpperCase()
                ) : (
                  <UserRound className="size-4" />
                )}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {profile.name || "Your name"}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {profile.email}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Account security</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs leading-5 text-muted-foreground">
            <p>
              Your role, account status and subscription plan are managed by
              PizzaHub administrators and cannot be changed here.
            </p>
            <p>
              Password changes are handled through your sign-in settings, never
              through this form.
            </p>
          </CardContent>
        </Card>
      </aside>
    </div>
  )
}
