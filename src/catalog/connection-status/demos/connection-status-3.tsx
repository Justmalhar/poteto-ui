"use client"

import * as React from "react"
import { UnplugIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ConnectionStatus, type ConnectionState } from "@/components/ai/connection-status"

const SCRIPT: { state: ConnectionState; after: number }[] = [
  { state: { type: "offline" }, after: 2200 },
  { state: { type: "reconnecting", attempt: 1, retryIn: 2 }, after: 2600 },
  { state: { type: "reconnecting", attempt: 2, retryIn: 3 }, after: 3600 },
  { state: { type: "catching-up", received: 7, missed: 31 }, after: 600 },
  { state: { type: "catching-up", received: 22, missed: 31 }, after: 600 },
  { state: { type: "catching-up", received: 31, missed: 31 }, after: 500 },
  { state: { type: "resumed", missed: 31 }, after: 3200 },
]

export default function ConnectionStatusOutage() {
  const [step, setStep] = React.useState(-1)
  const at = SCRIPT[step]

  React.useEffect(() => {
    if (!at) return
    const timer = setTimeout(() => setStep((current) => (current + 1 < SCRIPT.length ? current + 1 : -1)), at.after)
    return () => clearTimeout(timer)
  }, [at])

  const drop = () => setStep(0)
  return (
    <div className="flex w-full max-w-[460px] flex-col gap-3">
      <ConnectionStatus
        state={at?.state ?? { type: "online" }}
        runContinues
        queued={1}
        onRetry={() => setStep(3)}
        onDismiss={() => setStep(-1)}
      />
      <div className="flex items-center justify-between gap-3 rounded-lg bg-card py-2 pr-2 pl-4">
        <span className="text-ui font-medium">{at ? "Playing an outage" : "Connected"}</span>
        <Button variant="secondary" size="sm" disabled={!!at} focusableWhenDisabled onClick={drop}>
          <UnplugIcon data-icon="inline-start" aria-hidden />
          Drop the connection
        </Button>
      </div>
    </div>
  )
}
