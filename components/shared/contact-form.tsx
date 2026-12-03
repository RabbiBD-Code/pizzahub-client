"use client"

import { useState } from "react"
import { Mail, Send } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

/**
 * Composes a prefilled email to the support address and hands it to the
 * visitor's mail app. Nothing is sent silently and there is no backend to
 * pretend to call, so the page never claims a message was delivered.
 */
export function ContactForm() {
  const [name, setName] = useState("")
  const [subject, setSubject] = useState("")
  const [message, setMessage] = useState("")
  const [note, setNote] = useState<string | null>(null)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const body = `Name: ${name}\n\n${message}`
    const href = `mailto:support@pizzahub.com?subject=${encodeURIComponent(
      subject || "PizzaHub enquiry"
    )}&body=${encodeURIComponent(body)}`

    window.location.href = href
    setNote(
      "Your email app should have opened with the message ready to send. If nothing happened, write to support@pizzahub.com directly."
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name">Your name</Label>
          <Input
            id="contact-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            minLength={2}
            maxLength={80}
            placeholder="Rafi Rahman"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-subject">Subject</Label>
          <Input
            id="contact-subject"
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            maxLength={120}
            placeholder="Question about an order"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea
          id="contact-message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          required
          minLength={10}
          maxLength={2000}
          rows={5}
          placeholder="Tell us what happened, including your order number if you have one."
        />
      </div>

      {note ? (
        <p
          role="status"
          className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-2.5 text-sm text-sky-800 dark:text-sky-300"
        >
          {note}
        </p>
      ) : null}

      <Button type="submit">
        <Send aria-hidden="true" />
        Open in my email app
      </Button>

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Mail className="size-3.5" aria-hidden="true" />
        Or write to us directly at support@pizzahub.com
      </p>
    </form>
  )
}
