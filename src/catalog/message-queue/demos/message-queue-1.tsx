"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { Message } from "@/components/ai/message"
import { MessageQueue, type QueuedMessage, type QueueDelivery, type QueueRun } from "@/components/ai/message-queue"

const START: QueuedMessage[] = [
  { id: "m1", text: "Skip the two test accounts", status: "delivered", step: "step 3, Match payments" },
  { id: "m2", text: "Treat Stripe fees as a separate line", status: "steering" },
  { id: "m3", text: "Draft a note to Lindqvist about the missing invoice", status: "queued" },
  { id: "m4", text: "Export the final table as a spreadsheet", status: "queued" },
  { id: "m5", text: "Compare the total with September", status: "queued" },
]

const STATUS = { queue: "queued", steer: "steering", interrupt: "interrupting" } as const

export default function MessageQueueChat() {
  const [items, setItems] = React.useState(START)
  const [run, setRun] = React.useState<QueueRun>("running")
  const nextId = React.useRef(6)
  const deliver = (id: string, delivery: QueueDelivery) =>
    setItems((all) => all.map((item) => (item.id === id ? { ...item, status: STATUS[delivery] } : item)))
  return (
    <div className="flex w-full max-w-[560px] flex-col gap-5 rounded-xl bg-card p-4">
      <Message role="user" animate={false}>
        Reconcile the October payments against our invoices.
      </Message>
      <Message role="assistant" animate={false}>
        {run === "running" ? <span className="text-shimmer">Step 4 of 6, checking the totals</span> : "Stopped at step 4 of 6."}
      </Message>
      <div className="flex flex-col gap-2">
        <MessageQueue
          items={items}
          run={run}
          onItemsChange={setItems}
          onDeliver={deliver}
          onSendAll={() => {
            setItems([])
            setRun("running")
          }}
          onDiscardAll={() => setItems([])}
        />
        <Composer
          placeholder="Add a follow-up"
          status={run === "running" ? "streaming" : "idle"}
          queueing
          onStop={() => setRun("stopped")}
          onSubmit={(text) => setItems((all) => [...all, { id: `m${nextId.current++}`, text, status: "queued" }])}
        />
      </div>
    </div>
  )
}
