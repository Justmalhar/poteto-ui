"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { ConnectionStatus, type ConnectionState } from "@/components/ai/connection-status"
import { Message } from "@/components/ai/message"

const BEFORE = "The Q3 churn rose in one group only: teams of two to five people on monthly plans."
const AFTER = " They left in the first 40 days, mostly before inviting a third person."

export default function ConnectionStatusChat() {
  const [state, setState] = React.useState<ConnectionState>({ type: "reconnecting", attempt: 2, retryIn: 12 })
  const back = state.type === "resumed" || state.type === "online"

  React.useEffect(() => {
    if (state.type !== "catching-up") return
    const timer = setTimeout(
      () => setState(state.received >= state.missed ? { type: "resumed", missed: state.missed } : { ...state, received: Math.min(state.missed, state.received + 6) }),
      300
    )
    return () => clearTimeout(timer)
  }, [state])

  return (
    <div className="flex w-full max-w-[560px] flex-col gap-5 rounded-xl bg-card p-4">
      <Message role="user" animate={false}>
        Why did churn go up last quarter?
      </Message>
      <Message role="assistant" animate={false}>
        {BEFORE}
        {back && AFTER}
      </Message>
      <div className="flex flex-col gap-2">
        <ConnectionStatus
          state={state}
          runContinues
          draftSaved
          onRetry={() => setState({ type: "catching-up", received: 0, missed: 24 })}
          onDismiss={() => setState({ type: "online" })}
        />
        <Composer defaultValue="Which plan should we fix first?" />
      </div>
    </div>
  )
}
