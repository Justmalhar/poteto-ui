"use client"

import * as React from "react"
import { GenerationCard, type GenerationProblem } from "@/components/ai/generation-card"
import { KIOSKS } from "../variations"

const PROMPT = "A 1920s style travel poster of a striped beach kiosk"

export default function GenerationCardProblems() {
  const [runs, setRuns] = React.useState<Record<string, number>>({})
  const active = Object.values(runs).some((progress) => progress < 1)

  React.useEffect(() => {
    if (!active) return
    const timer = setInterval(() => setRuns((all) => Object.fromEntries(Object.entries(all).map(([id, progress]) => [id, Math.min(1, progress + 0.02)]))), 60)
    return () => clearInterval(timer)
  }, [active])

  const start = (id: string) => setRuns((all) => ({ ...all, [id]: 0 }))
  const problem = (id: string, details: GenerationProblem) => (id in runs ? undefined : { ...details, onAction: () => start(id) })

  return (
    <div className="flex flex-wrap justify-center gap-4">
      <GenerationCard
        src={KIOSKS[0].src}
        alt={KIOSKS[0].alt}
        progress={runs.failed ?? 0}
        problem={problem("failed", { kind: "failed", reason: "The image model stopped at 62%. You were not charged." })}
        hideAction
      />
      <GenerationCard
        src={KIOSKS[1].src}
        alt={KIOSKS[1].alt}
        progress={runs.held ?? 0}
        problem={problem("held", { kind: "held", reason: "The prompt names a living artist, and this model does not copy one.", suggestion: PROMPT, actionLabel: "Use this prompt" })}
        hideAction
      />
    </div>
  )
}
