"use client"

import * as React from "react"
import { Label } from "@/components/ui/label"
import { ShortcutKeys, ShortcutRecorder, matchesShortcut, useShortcutPlatform } from "@/components/ui/shortcut-recorder"
import { Textarea } from "@/components/ui/textarea"

export default function ShortcutRecorderSend() {
  const platform = useShortcutPlatform()
  const [keys, setKeys] = React.useState<string | null>("Mod+Enter")
  const [draft, setDraft] = React.useState("Summarize the Porto visit in five lines.")
  const [sent, setSent] = React.useState<string[]>([])
  return (
    <div className="flex w-full max-w-[380px] flex-col gap-4 rounded-lg bg-card p-5 shadow-ring">
      <div className="flex flex-col gap-2">
        <Label htmlFor="send-key">Send with</Label>
        <ShortcutRecorder id="send-key" label="Send message" value={keys} onValueChange={setKeys} resetValue="Mod+Enter" />
      </div>
      <div className="flex flex-col gap-2">
        <Textarea
          aria-label="Message"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (!matchesShortcut(event.nativeEvent, keys, platform) || event.nativeEvent.isComposing) return
            event.preventDefault()
            if (draft.trim()) setSent((all) => [...all, draft.trim()])
            setDraft("")
          }}
        />
        <p role="status" className="flex min-h-5 flex-wrap items-center gap-1.5 text-caption text-muted-foreground">
          {sent.length > 0 ? <span className="truncate">Sent: {sent.at(-1)}</span> : keys ? <>Try it here with <ShortcutKeys value={keys} /></> : "No key set, so use the Send button"}
        </p>
      </div>
    </div>
  )
}
