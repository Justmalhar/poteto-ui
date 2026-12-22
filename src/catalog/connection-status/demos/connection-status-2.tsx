"use client"


import { ConnectionStatus } from "@/components/ai/connection-status"

const noop = () => {}

export default function ConnectionStatusStates() {
  return (
    <div className="flex w-full max-w-[480px] flex-col gap-2">
      <ConnectionStatus state={{ type: "offline" }} draftSaved queued={2} onRetry={noop} />
      <ConnectionStatus state={{ type: "reconnecting", attempt: 3 }} runContinues />
      <ConnectionStatus state={{ type: "catching-up", received: 18, missed: 42 }} />
      <ConnectionStatus state={{ type: "resumed", missed: 42 }} onDismiss={noop} />
      <ConnectionStatus state={{ type: "degraded", provider: "Claude" }} onSwitch={noop} onDismiss={noop} />
      <ConnectionStatus state={{ type: "lost", savedUpTo: "step 6 of 9" }} onRestart={noop} />
    </div>
  )
}
