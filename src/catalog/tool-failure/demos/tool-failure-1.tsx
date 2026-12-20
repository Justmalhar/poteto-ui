"use client"

import * as React from "react"
import { GlobeIcon, RotateCcwIcon, SearchIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ToolCall } from "@/components/ai/tool-call"
import { ToolFailure } from "@/components/ai/tool-failure"

export default function ToolFailureRetry() {
  const [phase, setPhase] = React.useState<"failed" | "retrying" | "done">("failed")

  React.useEffect(() => {
    if (phase !== "retrying") return
    const timer = setTimeout(() => setPhase("done"), 1400)
    return () => clearTimeout(timer)
  }, [phase])

  return (
    <div className="flex w-full max-w-lg flex-col gap-2 rounded-xl bg-card p-5">
      <ToolCall name="Search the web" icon={<SearchIcon />} description="EU AI Act general purpose model duties" status="done" duration={1.9} />
      {phase === "done" ? (
        <ToolCall name="Fetch page" icon={<GlobeIcon />} description="artificialintelligenceact.eu/article/53" status="done" duration={1.3} />
      ) : (
        <ToolFailure
          name="Fetch page"
          icon={<GlobeIcon />}
          description="artificialintelligenceact.eu/article/53"
          error="Request timed out after 30s. The site did not respond."
          attempt={1}
          maxAttempts={3}
          retrying={phase === "retrying"}
          onRetry={() => setPhase("retrying")}
        />
      )}
      {phase === "done" && (
        <Button variant="secondary" size="sm" className="mt-2 self-start" onClick={() => setPhase("failed")}>
          <RotateCcwIcon data-icon="inline-start" aria-hidden />
          Replay
        </Button>
      )}
    </div>
  )
}
