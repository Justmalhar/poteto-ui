"use client"

import { CodingAgent } from "@/components/templates/coding-agent"

export default function CodingAgentPhone() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <CodingAgent branch="fix/billing-ci" />
      </div>
    </div>
  )
}
