"use client"

import { RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { TerminalBlock, type TerminalLine } from "@/components/ai/terminal-block"
import { usePlayhead } from "@/components/ai/tool-call"

const OUTPUT: TerminalLine[] = [
  { text: "$ next build", tone: "muted" },
  "   ▲ Next.js 16.0.3",
  "   Creating an optimized production build ...",
  " ✓ Compiled successfully in 4.1s",
  "   Linting and checking validity of types ...",
  "",
  "./src/app/billing/page.tsx:42:18",
  { text: "Type error: Property 'seats' does not exist on type 'Plan'.", tone: "error" },
  "",
  "  40 |   const plan = await getPlan(id)",
  "  41 |   return (",
  "> 42 |     <Seats count={plan.seats} />",
  "     |                        ^",
  "  43 |   )",
  "  44 | }",
  "",
  "./src/app/billing/invoice.tsx:17:9",
  { text: "Type error: 'total' is possibly 'undefined'.", tone: "error" },
  "",
  { text: "Next.js build worker exited with code: 1", tone: "error" },
]
const STEP = 140

export default function TerminalBlockFailure() {
  const { t, done, replay } = usePlayhead(OUTPUT.length * STEP + 300)
  const shown = Math.min(OUTPUT.length, Math.floor(t / STEP))
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-xl bg-card p-5">
      <TerminalBlock
        command="bun run build"
        lines={OUTPUT.slice(0, shown)}
        status={done ? "error" : "running"}
        exitCode={1}
        duration={11.4}
        collapseAfter={8}
      />
      <Button variant="secondary" size="sm" className="self-start" onClick={replay}>
        <RotateCcwIcon data-icon="inline-start" aria-hidden />
        Replay
      </Button>
    </div>
  )
}
