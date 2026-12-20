"use client"

import * as React from "react"
import { SendIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { AgentLimitNotice, AgentLimits } from "@/components/ai/agent-limits"

const LIMIT = 20

export default function AgentLimitsFilling() {
  const [used, setUsed] = React.useState(14)
  const full = used >= LIMIT
  return (
    <div className="flex w-full max-w-[320px] flex-col items-stretch gap-3">
      <AgentLimits
        plan="Free"
        title="Today"
        meters={[
          { label: "Messages", used, limit: LIMIT },
          { label: "Image generations", used: Math.floor(used / 4), limit: 5 },
        ]}
        resetIn={full ? 15 : undefined}
        onReset={() => setUsed(0)}
      />
      {full ? (
        <AgentLimitNotice reason="Daily limit reached." onUpgrade={() => {}} />
      ) : (
        <Button variant="outline" onClick={() => setUsed((n) => n + 1)} className="self-center">
          <SendIcon data-icon="inline-start" aria-hidden />
          Send a message
        </Button>
      )}
    </div>
  )
}
