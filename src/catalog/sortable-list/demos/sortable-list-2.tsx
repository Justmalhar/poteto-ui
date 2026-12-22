"use client"

import * as React from "react"
import { SortableList } from "@/components/ui/sortable-list"
import { Switch } from "@/components/ui/switch"

const MODELS = [
  { id: "a", label: "Marlow Large", note: "First choice" },
  { id: "b", label: "Marlow Small", note: "When Large is slow" },
  { id: "c", label: "Juniper 3", note: "When Marlow is down" },
  { id: "d", label: "Local Kestrel", note: "Last resort" },
]

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export default function SortableListSave() {
  const [models, setModels] = React.useState(MODELS)
  const [offline, setOffline] = React.useState(true)
  return (
    <div className="flex min-h-[270px] w-full max-w-[360px] flex-col gap-2 rounded-lg bg-card p-3 shadow-ring">
      <label className="flex items-center justify-between gap-3 px-2 py-1 text-ui font-medium">
        Make the next save fail
        <Switch checked={offline} onCheckedChange={setOffline} />
      </label>
      <SortableList
        aria-label="Fallback order"
        items={models}
        onReorder={async (next) => {
          await wait(1100)
          if (offline) {
            setOffline(false)
            throw new Error("offline")
          }
          setModels(next)
        }}
      >
        {(model, { saving }) => (
          <div className="flex min-h-10 items-center justify-between gap-3 pe-2">
            <span className="min-w-0 truncate text-ui font-medium">{model.label}</span>
            <span className="shrink-0 text-caption text-muted-foreground">{saving ? "Saving" : model.note}</span>
          </div>
        )}
      </SortableList>
    </div>
  )
}
