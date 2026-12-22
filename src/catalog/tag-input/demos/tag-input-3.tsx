"use client"

import * as React from "react"
import { Label } from "@/components/ui/label"
import { TagInput } from "@/components/ui/tag-input"

export default function TagInputLimits() {
  const [topics, setTopics] = React.useState(["medical advice", "legal advice", "competitor pricing", "internal project names that were never announced to customers"])
  return (
    <div className="flex w-full max-w-[300px] flex-col gap-5 rounded-lg bg-card p-4 shadow-ring">
      <div className="flex flex-col gap-2">
        <Label htmlFor="topics-full">Topics to avoid</Label>
        <TagInput id="topics-full" noun="topic" max={4} value={topics} onValueChange={setTopics} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="topics-empty">Topics to pass to a person</Label>
        <TagInput id="topics-empty" noun="topic" max={4} placeholder="Refunds, complaints" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="topics-locked">Set by your admin</Label>
        <TagInput id="topics-locked" noun="topic" defaultValue={["passwords", "card numbers"]} disabled />
      </div>
    </div>
  )
}
