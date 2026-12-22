"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MessageQueue, type QueuedMessage } from "@/components/ai/message-queue"

const LEFT: QueuedMessage[] = [
  { id: "a", text: "Use the staging database for the dry run" },
  { id: "b", text: "Keep the old column until Friday" },
  { id: "c", text: "Post the summary in the release channel" },
]

export default function MessageQueueLeftovers() {
  const [items, setItems] = React.useState(LEFT)
  const [result, setResult] = React.useState("")
  const end = (text: string) => {
    setResult(text)
    setItems([])
  }
  return (
    <div className="flex w-full max-w-[460px] flex-col items-center gap-3">
      <MessageQueue
        items={items}
        run="failed"
        onItemsChange={setItems}
        onDeliver={() => {}}
        onSendAll={() => end(`Sent ${items.length} to a new run, in order.`)}
        onDiscardAll={() => end("Discarded. Nothing was sent.")}
      />
      {items.length === 0 && (
        <div className="flex items-center gap-3 rounded-full bg-card py-1.5 pr-1.5 pl-4 text-ui font-medium">
          {result || "The queue is empty."}
          <Button variant="secondary" size="sm" onClick={() => setItems(LEFT)}>
            <RotateCcwIcon data-icon="inline-start" aria-hidden />
            Reset
          </Button>
        </div>
      )}
    </div>
  )
}
