"use client"

import * as React from "react"
import { MessageQueue, type QueuedMessage } from "@/components/ai/message-queue"

const OFFLINE: QueuedMessage[] = [
  { id: "a", text: "Check whether the Porto warehouse has the 40 centimetre shelves before you confirm the delivery slot with the carrier" },
  { id: "b", text: "Ask for a morning slot" },
  { id: "c", text: "Add Inês to the thread" },
  { id: "d", text: "Use the cost centre from last month" },
  { id: "e", text: "Hold the invoice" },
]

const MISSED: QueuedMessage[] = [
  { id: "x", text: "Stop before you email the supplier", status: "failed", error: "The run ended before it could be read." },
]

export default function MessageQueueNarrow() {
  const [offline, setOffline] = React.useState(OFFLINE)
  const [missed, setMissed] = React.useState(MISSED)
  return (
    <div className="flex w-full max-w-[300px] flex-col gap-3">
      <MessageQueue items={offline} run="offline" maxVisible={3} onItemsChange={setOffline} onDeliver={() => {}} />
      <MessageQueue
        items={missed}
        onItemsChange={setMissed}
        onDeliver={(id) => setMissed((all) => all.map((item) => (item.id === id ? { ...item, status: "steering" } : item)))}
      />
    </div>
  )
}
