"use client"

import * as React from "react"
import { GitBranchIcon, RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ToolApproval } from "@/components/ai/tool-approval"
import { ToolCall } from "@/components/ai/tool-call"

const COMMAND = "git push origin --delete feature/old-checkout"

export default function ToolApprovalButtons() {
  const [run, setRun] = React.useState(0)
  const [phase, setPhase] = React.useState<"ask" | "running" | "done" | "denied">("ask")

  React.useEffect(() => {
    if (phase !== "running") return
    const timer = setTimeout(() => setPhase("done"), 1600)
    return () => clearTimeout(timer)
  }, [phase])

  const reset = () => {
    setPhase("ask")
    setRun((r) => r + 1)
  }

  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-xl bg-card p-5">
      <p className="text-prose font-normal text-foreground">The old checkout branch is merged. I can delete it from the remote.</p>
      {phase === "running" || phase === "done" ? (
        <ToolCall
          name="Delete remote branch"
          icon={<GitBranchIcon />}
          description="feature/old-checkout"
          status={phase === "done" ? "done" : "running"}
          duration={phase === "done" ? 1.6 : undefined}
          args={COMMAND}
          result={phase === "done" ? "To github.com:acme/web.git\n - [deleted]         feature/old-checkout" : undefined}
        />
      ) : (
        <ToolApproval
          key={run}
          name="Delete remote branch"
          icon={<GitBranchIcon />}
          description="This cannot be undone from here"
          command={COMMAND}
          approveLabel="Delete"
          onApprove={() => setPhase("running")}
          onDeny={() => setPhase("denied")}
        />
      )}
      {phase !== "ask" && (
        <Button variant="secondary" size="sm" className="self-start" onClick={reset}>
          <RotateCcwIcon data-icon="inline-start" aria-hidden />
          Ask again
        </Button>
      )}
    </div>
  )
}
