"use client"

import { useState } from "react"
import { Switch } from "@/components/ui/switch"

const ROWS = [
  { id: "memory", title: "Memory", hint: "Remember facts you share across chats." },
  { id: "search", title: "Web search", hint: "Look things up when the answer may be stale." },
  { id: "sound", title: "Sounds", hint: "Play a soft tick when a reply finishes." },
]

export default function SwitchSettingsList() {
  const [on, setOn] = useState<Record<string, boolean>>({ memory: true, search: true, sound: false })
  return (
    <div className="flex w-full max-w-md flex-col gap-5 rounded-lg bg-card p-5">
      {ROWS.map((row) => (
        <div key={row.id} className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-0.5">
            <label htmlFor={`switch-4-${row.id}`} className="text-ui font-medium text-foreground">{row.title}</label>
            <p className="text-caption text-muted-foreground">{row.hint}</p>
          </div>
          <Switch
            id={`switch-4-${row.id}`}
            checked={on[row.id]}
            onCheckedChange={(checked) => setOn({ ...on, [row.id]: checked })}
          />
        </div>
      ))}
    </div>
  )
}
