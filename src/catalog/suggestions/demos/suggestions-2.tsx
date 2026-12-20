"use client"

import * as React from "react"
import { CodeIcon, GlobeIcon, ImageIcon, PenLineIcon, RotateCcwIcon, SparklesIcon } from "lucide-react"
import { Suggestions } from "@/components/ai/suggestions"
import { Button } from "@/components/ui/button"

const ITEMS = [
  { label: "Search the web", icon: <GlobeIcon aria-hidden /> },
  { label: "Generate an image", icon: <ImageIcon aria-hidden /> },
  { label: "Review my code", icon: <CodeIcon aria-hidden /> },
  { label: "Help me write", icon: <PenLineIcon aria-hidden /> },
  { label: "Surprise me", icon: <SparklesIcon aria-hidden /> },
]

export default function SuggestionsWithIcons() {
  const [run, setRun] = React.useState(0)
  return (
    <div className="flex w-full max-w-[560px] flex-col items-center gap-4 rounded-xl bg-card p-5">
      <Suggestions key={run} items={ITEMS} className="justify-center" />
      <Button variant="secondary" size="sm" onClick={() => setRun((n) => n + 1)}>
        <RotateCcwIcon data-icon="inline-start" aria-hidden />
        Replay
      </Button>
    </div>
  )
}
