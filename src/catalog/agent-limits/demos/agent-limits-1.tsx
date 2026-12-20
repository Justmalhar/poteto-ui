"use client"

import { AgentLimits } from "@/components/ai/agent-limits"

const tokens = (value: number) => `${(value / 1_000_000).toFixed(2).replace(/\.?0+$/, "")}M`

export default function AgentLimitsCard() {
  return (
    <AgentLimits
      plan="Pro"
      meters={[
        { label: "Messages", used: 312, limit: 500 },
        { label: "Tokens", used: 1_740_000, limit: 2_000_000, format: tokens },
      ]}
      resetIn={4 * 3600 + 12 * 60 + 8}
      onUpgrade={() => {}}
    />
  )
}
