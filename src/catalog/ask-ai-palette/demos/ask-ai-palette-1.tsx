"use client"

import { AskAiPalette } from "@/components/templates/ask-ai-palette"

export default function AskAiPaletteDefault() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <AskAiPalette />
    </div>
  )
}
