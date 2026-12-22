"use client"

import * as React from "react"
import { Label } from "@/components/ui/label"
import { ShortcutRecorder } from "@/components/ui/shortcut-recorder"

const OTHERS = [{ label: "Search chats", value: "Mod+K" }]

function Row({ id, title, start, disabled }: { id: string; title: string; start: string | null; disabled?: boolean }) {
  const [value, setValue] = React.useState(start)
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{title}</Label>
      <ShortcutRecorder id={id} label={title} value={value} onValueChange={setValue} bindings={OTHERS} resetValue={start === null ? "Mod+Shift+D" : undefined} disabled={disabled} />
    </div>
  )
}

export default function ShortcutRecorderStates() {
  return (
    <div className="flex w-full max-w-[300px] flex-col gap-4 rounded-lg bg-card p-4 shadow-ring">
      <Row id="keys-clash" title="Run code" start="Mod+K" />
      <Row id="keys-empty" title="Dictate" start={null} />
      <Row id="keys-locked" title="Lock screen, set by your admin" start="Mod+Alt+L" disabled />
    </div>
  )
}
