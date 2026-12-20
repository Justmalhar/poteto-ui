"use client"

import { RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { TerminalBlock, type TerminalLine } from "@/components/ai/terminal-block"
import { usePlayhead } from "@/components/ai/tool-call"

const OUTPUT: TerminalLine[] = [
  { text: "bun test v1.3.2", tone: "muted" },
  "",
  "src/lib/format.test.ts:",
  "✓ formatDuration > seconds under a minute [0.12ms]",
  "✓ formatDuration > minutes and seconds [0.04ms]",
  "src/billing/proration.test.ts:",
  "✓ prorates a seat added mid cycle [0.31ms]",
  "✓ rounds to the nearest cent [0.08ms]",
  "",
  " 4 pass",
  " 0 fail",
  { text: "Ran 4 tests across 2 files. [86.00ms]", tone: "muted" },
]
const STEP = 220

export default function TerminalBlockStreaming() {
  const { t, done, replay } = usePlayhead(OUTPUT.length * STEP + 300)
  const shown = Math.min(OUTPUT.length, Math.floor(t / STEP))
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-xl bg-card p-5">
      <TerminalBlock command="bun test" lines={OUTPUT.slice(0, shown)} status={done ? "ok" : "running"} duration={2.9} />
      <Button variant="secondary" size="sm" className="self-start" onClick={replay}>
        <RotateCcwIcon data-icon="inline-start" aria-hidden />
        Replay
      </Button>
    </div>
  )
}
