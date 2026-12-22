"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { TagInput } from "@/components/ui/tag-input"

const emailProblem = (tag: string) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tag) ? null : tag.includes("@") ? "the part after @ is not finished" : "an email needs an @")

export default function TagInputInvite() {
  const [people, setPeople] = React.useState(["ines@harborlane.co", "tomas.reyes@harborlane", "wei@harborlane.co"])
  const [sent, setSent] = React.useState(0)
  const wrong = people.filter(emailProblem).length
  return (
    <form
      className="flex w-full max-w-[420px] flex-col gap-3 rounded-lg bg-card p-5 shadow-ring"
      onSubmit={(event) => {
        event.preventDefault()
        setSent(people.length)
        setPeople([])
      }}
    >
      <Label htmlFor="invite-people">Invite to Research workspace</Label>
      <TagInput
        id="invite-people"
        name="people"
        noun="email"
        inputMode="email"
        placeholder="Add an email"
        required
        value={people}
        onValueChange={(next) => {
          setPeople(next)
          setSent(0)
        }}
        normalize={(tag) => tag.trim().toLowerCase()}
        validate={emailProblem}
      />
      <div className="flex items-center justify-between gap-3">
        <p role="status" className="text-ui text-muted-foreground">
          {sent ? `${sent} invited` : wrong ? "Press the marked email to fix it" : "They join as editors"}
        </p>
        <Button type="submit">Send invites</Button>
      </div>
    </form>
  )
}
