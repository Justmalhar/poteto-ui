"use client"

import * as React from "react"
import { ShortcutRecorder, type ShortcutBinding } from "@/components/ui/shortcut-recorder"

const DEFAULTS: ShortcutBinding[] = [
  { label: "Send message", value: "Mod+Enter" },
  { label: "New chat", value: "Mod+Shift+O" },
  { label: "Search chats", value: "Mod+K" },
  { label: "Stop the agent", value: "Mod+." },
]

export default function ShortcutRecorderSettings() {
  const [bindings, setBindings] = React.useState(DEFAULTS.map((binding, i) => (i === 1 ? { ...binding, value: "Mod+J" } : binding)))
  return (
    <div className="flex w-full max-w-[480px] flex-col gap-3 rounded-lg bg-card p-5 shadow-ring">
      <p className="text-title font-medium">Keyboard shortcuts</p>
      <ul className="@container flex flex-col gap-3">
        {bindings.map((binding, i) => (
          <li key={binding.label} className="flex flex-col gap-1.5 @sm:flex-row @sm:gap-4">
            <span className="shrink-0 text-ui font-medium @sm:w-32 @sm:pt-2.5">{binding.label}</span>
            <ShortcutRecorder
              label={binding.label}
              value={binding.value}
              bindings={bindings}
              resetValue={DEFAULTS[i].value}
              onValueChange={(value, replaced) =>
                setBindings((all) =>
                  all.map((entry) => (entry.label === binding.label ? { ...entry, value } : entry.label === replaced?.label ? { ...entry, value: null } : entry))
                )
              }
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
