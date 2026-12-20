"use client"

import * as React from "react"
import { PlayIcon, SquareIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { NumberTicker } from "@/components/ai/number-ticker"

export default function NumberTickerTokens() {
  const [tokens, setTokens] = React.useState(18_204)
  const [running, setRunning] = React.useState(true)
  React.useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => setTokens((t) => t + 40 + Math.floor(Math.random() * 180)), 900)
    return () => window.clearInterval(timer)
  }, [running])

  return (
    <div className="flex w-full max-w-xs flex-col gap-4 rounded-xl bg-card p-5">
      <div className="flex flex-col gap-1">
        <span className="text-caption text-muted-foreground">Tokens this session</span>
        <NumberTicker value={tokens} className="text-figure font-medium" />
      </div>
      <Button variant="secondary" size="sm" className="self-start" onClick={() => setRunning((r) => !r)}>
        {running ? <SquareIcon data-icon="inline-start" aria-hidden /> : <PlayIcon data-icon="inline-start" aria-hidden />}
        {running ? "Stop generating" : "Resume"}
      </Button>
    </div>
  )
}
