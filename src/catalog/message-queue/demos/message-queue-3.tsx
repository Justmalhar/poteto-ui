"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { StatusIcon } from "@/components/ui/status-icon"
import { MessageQueue, type QueuedMessage, type QueueDelivery } from "@/components/ai/message-queue"

const STEPS = ["Read the 14 interview notes", "Group quotes by theme", "Count how often each appears", "Write the summary"]
const START: QueuedMessage[] = [
  { id: "a", text: "Leave out the pilot interviews", status: "steering" },
  { id: "b", text: "Quote people by role, not by name" },
  { id: "c", text: "Then turn it into three slides" },
]
const STATUS = { queue: "queued", steer: "steering", interrupt: "interrupting" } as const

export default function MessageQueueLive() {
  const [step, setStep] = React.useState(0)
  const [items, setItems] = React.useState(START)
  const finished = step >= STEPS.length

  React.useEffect(() => {
    if (finished) return
    const interrupted = items.some((item) => item.status === "interrupting")
    const timer = setTimeout(() => {
      const next = step + 1
      const ended = next >= STEPS.length
      setItems((all) =>
        all.map((item) =>
          item.status === "delivered" || ((item.status ?? "queued") === "queued" && !ended)
            ? item
            : { ...item, status: "delivered", step: ended ? "the end of the run" : `step ${next + 1}, ${STEPS[next]}` }
        )
      )
      setStep(next)
    }, interrupted ? 900 : 4500)
    return () => clearTimeout(timer)
  }, [step, finished, items])

  const deliver = (id: string, delivery: QueueDelivery) =>
    setItems((all) => all.map((item) => (item.id === id ? { ...item, status: STATUS[delivery] } : item)))

  return (
    <div className="flex w-full max-w-[460px] flex-col gap-2">
      <div className="flex items-center gap-2.5 px-4 py-1.5 text-ui font-medium">
        <StatusIcon aria-hidden status={finished ? "done" : "running"} />
        <span className="min-w-0 flex-1 truncate">{finished ? "Run finished" : STEPS[step]}</span>
        {finished ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setItems(START)
              setStep(0)
            }}
          >
            <RotateCcwIcon data-icon="inline-start" aria-hidden />
            Replay
          </Button>
        ) : (
          <span className="text-caption text-muted-foreground tabular-nums">
            Step {step + 1} of {STEPS.length}
          </span>
        )}
      </div>
      <MessageQueue items={items} onItemsChange={setItems} onDeliver={deliver} />
    </div>
  )
}
