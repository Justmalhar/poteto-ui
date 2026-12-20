"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

const LIMIT = 280

export default function TextareaFeedbackForm() {
  const [text, setText] = useState("")
  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-lg bg-card p-5">
      <p className="text-label text-foreground">What went wrong with this reply?</p>
      <Textarea
        value={text}
        maxLength={LIMIT}
        onChange={(event) => setText(event.target.value)}
        placeholder="The answer cited a deprecated API..."
        aria-label="Feedback"
      />
      <div className="flex items-center justify-between">
        <span className="text-caption text-muted-foreground tabular-nums">{text.length} / {LIMIT}</span>
        <Button size="sm" disabled={!text.trim()}>Send feedback</Button>
      </div>
    </div>
  )
}
