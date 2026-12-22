"use client"

import { TokenFlow } from "@/components/dashboard/token-flow"
import { WEEK } from "@/components/dashboard/token-flow-data"

export default function TokenFlowWeek() {
  return (
    <div className="w-full max-w-[860px]">
      <TokenFlow title="Where the money went" description="Dec 7 to Dec 13, all agents" data={WEEK} />
    </div>
  )
}
