"use client"

import * as React from "react"
import { Message } from "@/components/ai/message"
import { BranchSwitcher } from "@/components/ai/branch-switcher"
import { StreamingText, useSimulatedStream } from "@/components/ai/streaming-text"

const VERSIONS = [
  "Lisbon in late May: warm days, few crowds, and the jacaranda trees are in bloom.",
  "Porto, if you like food more than beaches. Book a port cellar tour on the south bank.",
  "The Algarve. Rent a car, base yourself in Lagos, and do the Seven Hanging Valleys walk early.",
]

export default function BranchSwitcherVersions() {
  const [index, setIndex] = React.useState(2)
  const { text, streaming } = useSimulatedStream(VERSIONS[index], { startDelay: 150, interval: 55 })
  return (
    <div className="flex w-full max-w-lg flex-col gap-6 rounded-xl bg-card p-5">
      <Message role="user">Where should I go in Portugal for a week?</Message>
      <Message role="assistant" footer={<BranchSwitcher index={index} count={VERSIONS.length} onIndexChange={setIndex} className="-ml-1.5" />}>
        <StreamingText text={text} streaming={streaming} />
      </Message>
    </div>
  )
}
