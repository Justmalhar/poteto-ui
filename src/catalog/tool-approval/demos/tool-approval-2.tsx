"use client"

import * as React from "react"
import { RotateCcwIcon, TerminalIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ToolApproval } from "@/components/ai/tool-approval"
import { ToolCall } from "@/components/ai/tool-call"

const COMMAND = "rm -rf ./dist ./node_modules/.cache"

type Phase = "ask" | "approved" | "running" | "done" | "denied"

export default function ToolApprovalSlide() {
  const [run, setRun] = React.useState(0)
  const [phase, setPhase] = React.useState<Phase>("ask")

  React.useEffect(() => {
    // The locked track stays in view for a beat before the call takes its place.
    const next: Partial<Record<Phase, [Phase, number]>> = { approved: ["running", 700], running: ["done", 1200] }
    const step = next[phase]
    if (!step) return
    const timer = setTimeout(() => setPhase(step[0]), step[1])
    return () => clearTimeout(timer)
  }, [phase])

  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-xl bg-card p-5">
      {phase === "running" || phase === "done" ? (
        <ToolCall
          name="Run shell command"
          icon={<TerminalIcon />}
          description="Clears the build output and cache"
          status={phase === "done" ? "done" : "running"}
          duration={phase === "done" ? 1.2 : undefined}
          args={COMMAND}
          result={phase === "done" ? "Removed ./dist (14.2 MB) and ./node_modules/.cache (88.6 MB)" : undefined}
        />
      ) : (
        <ToolApproval
          key={run}
          variant="slide"
          name="Run shell command"
          icon={<TerminalIcon />}
          description="Clears the build output and cache"
          command={COMMAND}
          onApprove={() => setPhase("approved")}
          onDeny={() => setPhase("denied")}
        />
      )}
      {phase !== "ask" && phase !== "approved" && (
        <Button
          variant="secondary"
          size="sm"
          className="self-start"
          onClick={() => {
            setPhase("ask")
            setRun((r) => r + 1)
          }}
        >
          <RotateCcwIcon data-icon="inline-start" aria-hidden />
          Ask again
        </Button>
      )}
    </div>
  )
}
