"use client"

import { TokenFlow } from "@/components/dashboard/token-flow"
import { WEEK } from "@/components/dashboard/token-flow-data"

export default function TokenFlowNarrow() {
  return (
    <div className="w-full max-w-[360px]">
      <TokenFlow title="Where tokens went" description="Dec 7 to Dec 13" data={WEEK} defaultMeasure="tokens" />
    </div>
  )
}
