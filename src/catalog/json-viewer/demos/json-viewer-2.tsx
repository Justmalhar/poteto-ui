"use client"

import * as React from "react"
import { PlayIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { JsonViewer } from "@/components/ai/json-viewer"

const ARGUMENTS = JSON.stringify(
  {
    route: "Porto to Lyon",
    departs: "2026-11-04T06:40:00Z",
    truck: { plate: "44-VX-19", limit_kg: 24000 },
    stops: [
      { city: "Burgos", minutes: 45, reason: "Driver rest" },
      { city: "Bordeaux", minutes: 20, reason: "Two pallets for the fair" },
    ],
    message: "The load is light on the left side. Put the two pallets from Bordeaux there and check the straps again before the border.",
  },
  null,
  2
)

export default function JsonStreaming() {
  const [shown, setShown] = React.useState(130)
  const done = shown >= ARGUMENTS.length
  React.useEffect(() => {
    if (done) return
    const timer = setTimeout(() => setShown((now) => now + 7), 60)
    return () => clearTimeout(timer)
  }, [shown, done])
  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-3">
      <div className="min-h-[476px] w-full rounded-xl bg-card p-4">
        <JsonViewer title="Arguments" json={ARGUMENTS.slice(0, shown)} streaming={!done} defaultDepth={4} maxHeight={392} />
      </div>
      <Button variant="outline" size="sm" disabled={!done} onClick={() => setShown(0)}>
        <PlayIcon aria-hidden data-icon="inline-start" />
        Play again
      </Button>
    </div>
  )
}
