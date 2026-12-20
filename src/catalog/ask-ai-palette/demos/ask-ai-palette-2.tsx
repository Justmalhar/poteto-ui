"use client"

import { AskAiPalette } from "@/components/templates/ask-ai-palette"

export default function AskAiPalettePhone() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <AskAiPalette defaultPage="rate-limits" recentQuestions={["What happens when I hit the rate limit?", "How do I paginate a list?"]} />
      </div>
    </div>
  )
}
