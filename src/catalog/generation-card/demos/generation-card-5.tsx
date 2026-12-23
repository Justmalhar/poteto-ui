"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { GenerationGrid, type GenerationVariation } from "@/components/ai/generation-card"
import { KIOSKS } from "../variations"

export default function GenerationCardGrid() {
  const [chosen, setChosen] = React.useState("dusk")
  const [progress, setProgress] = React.useState<number>()

  React.useEffect(() => {
    if (progress === undefined || progress >= 1) return
    const timer = setTimeout(() => setProgress(Math.min(1, progress + 0.02)), 60)
    return () => clearTimeout(timer)
  }, [progress])

  const variations: GenerationVariation[] = KIOSKS.map((kiosk) =>
    kiosk.id !== "night"
      ? kiosk
      : { ...kiosk, progress: progress ?? 0, problem: progress === undefined ? { kind: "failed", reason: "The run timed out.", onAction: () => setProgress(0) } : undefined }
  )
  const number = KIOSKS.findIndex((kiosk) => kiosk.id === chosen) + 1

  return (
    <div className="flex w-full max-w-sm flex-col gap-4 rounded-xl bg-card p-5">
      <p className="text-prose font-normal text-pretty">Four takes on the beach kiosk. Pick one to go on with.</p>
      <GenerationGrid variations={variations} value={chosen} onValueChange={setChosen} />
      <div className="flex flex-wrap gap-2">
        <Button size="sm">Make {number} larger</Button>
        <Button variant="secondary" size="sm">
          More like {number}
        </Button>
      </div>
    </div>
  )
}
