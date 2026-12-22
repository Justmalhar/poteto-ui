"use client"

import * as React from "react"
import { ConfirmButton } from "@/components/ui/confirm-button"

const KEYS = [
  { name: "production-backend", used: "Used 2 minutes ago" },
  { name: "evals-nightly", used: "Used 9 hours ago" },
  { name: "old-prototype", used: "Never used" },
]

export default function ConfirmButtonCompact() {
  const [revoked, setRevoked] = React.useState<string[]>([])
  return (
    <ul className="flex w-full max-w-[340px] flex-col rounded-lg bg-card p-2 shadow-ring">
      {KEYS.map(({ name, used }) => (
        <li key={name} className="flex h-13 items-center gap-3 pr-1 pl-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-ui font-medium">{name}</p>
            <p className="truncate text-caption text-muted-foreground">{used}</p>
          </div>
          <ConfirmButton
            size="sm"
            variant="ghost"
            status={revoked.includes(name) ? "done" : "idle"}
            labels={{ confirm: "Revoke key", done: "Revoked" }}
            onConfirm={() => setRevoked((all) => [...all, name])}
            onUndo={() => setRevoked((all) => all.filter((key) => key !== name))}
          >
            Revoke
          </ConfirmButton>
        </li>
      ))}
    </ul>
  )
}
