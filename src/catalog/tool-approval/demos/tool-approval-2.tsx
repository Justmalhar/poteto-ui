"use client"

import * as React from "react"
import { RotateCcwIcon, TerminalIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ToolApproval } from "@/components/ai/tool-approval"

export default function ToolApprovalSlide() {
  const [run, setRun] = React.useState(0)
  const [decided, setDecided] = React.useState(false)
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-xl bg-card p-5">
      <ToolApproval
        key={run}
        variant="slide"
        name="Run shell command"
        icon={<TerminalIcon />}
        description="Clears the build output and cache"
        command="rm -rf ./dist ./node_modules/.cache"
        onApprove={() => setDecided(true)}
        onDeny={() => setDecided(true)}
      />
      {decided && (
        <Button
          variant="secondary"
          size="sm"
          className="self-start"
          onClick={() => {
            setDecided(false)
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
