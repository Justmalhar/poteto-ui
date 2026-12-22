"use client"

import * as React from "react"
import { Message } from "@/components/ai/message"
import { RefusalNotice, type RefusalState } from "@/components/ai/refusal-notice"

const INSTEAD = [
  { id: "band", label: "Show the pay bands for Design", detail: "Ranges by level, without names" },
  { id: "total", label: "Add up the team budget", detail: "One total for 11 people" },
]

export default function RefusalNoticeWorkspace() {
  const [state, setState] = React.useState<RefusalState>({ type: "refused" })
  const [asked, setAsked] = React.useState("")
  React.useEffect(() => {
    if (state.type !== "appealed") return
    const timer = setTimeout(() => setState({ type: "allowed", by: "Noor Haddad" }), 3200)
    return () => clearTimeout(timer)
  }, [state])
  return (
    <div className="flex w-full max-w-[460px] flex-col gap-4">
      <RefusalNotice
        state={state}
        limit={{ by: "workspace", name: "Harbor Goods", rule: "Salary data stays with the People team." }}
        reason="You asked for the pay of everyone in Design. Your role cannot see single salaries."
        alternatives={INSTEAD}
        onChoose={(id) => setAsked(INSTEAD.find((item) => item.id === id)?.label ?? "")}
        onAppeal={() => setState({ type: "appealed", to: "Noor Haddad" })}
        onRetry={() => setState({ type: "refused" })}
      />
      {asked && <Message role="user">{asked}</Message>}
    </div>
  )
}
