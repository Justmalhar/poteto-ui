"use client"

import * as React from "react"
import { ProviderIcon } from "@/components/ai/icons"
import { ResponseCompare, type CompareResponse } from "@/components/ai/response-compare"

const START: CompareResponse[] = [
  {
    id: "claude",
    name: "Claude Opus",
    icon: <ProviderIcon provider="claude" size={18} />,
    status: "done",
    seconds: 5.9,
    cost: 0.027,
    text: "Use `ON CONFLICT DO NOTHING` with a unique key on the event id. The second delivery then changes nothing, and you can answer 200 both times.",
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    icon: <ProviderIcon provider="deepseek" size={18} />,
    status: "stopped",
    text: "Keep a table of processed event ids and check it before you",
    error: "You stopped this one.",
  },
  {
    id: "gpt",
    name: "GPT",
    icon: <ProviderIcon provider="openai" size={18} />,
    status: "failed",
    text: "",
    error: "The provider is over its limit. It should answer again in about a minute.",
  },
]

const AGAIN: Record<string, string> = {
  deepseek: "Keep a table of processed event ids and check it before you write. Do both in one transaction, or two deliveries can pass the check at the same time.",
  gpt: "Make the handler idempotent. Store the event id with a unique constraint in the same transaction as the change.",
}

export default function CompareHardStates() {
  const [responses, setResponses] = React.useState(START)
  const [selected, setSelected] = React.useState<string | null>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])

  const patch = (id: string, next: Partial<CompareResponse>) => setResponses((all) => all.map((one) => (one.id === id ? { ...one, ...next } : one)))
  return (
    <div className="w-full max-w-[720px] rounded-xl bg-card p-4">
      <ResponseCompare
        responses={responses}
        selectedId={selected}
        onSelect={setSelected}
        onStop={(id) => {
          clearTimeout(timer.current)
          patch(id, { status: "stopped", error: "You stopped this one." })
        }}
        onRetry={(id) => {
          patch(id, { status: "waiting", text: "", error: undefined })
          clearTimeout(timer.current)
          timer.current = setTimeout(() => patch(id, { status: "done", text: AGAIN[id], seconds: 4.7, cost: 0.014 }), 1600)
        }}
      />
    </div>
  )
}
