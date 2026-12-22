"use client"

import * as React from "react"
import { CheckpointTimeline, type Checkpoint, type CheckpointTimelineProps } from "@/components/ai/checkpoint-timeline"

const POINTS: Checkpoint[] = [
  { id: "c5", label: "Rewrote the pricing page", time: "2:41 PM" },
  {
    id: "c4",
    label: "Moved checkout to the new form",
    time: "2:26 PM",
    returns: [
      { kind: "files", label: "pricing/page.tsx", detail: "+84 -31" },
      { kind: "chat", label: "4 messages after this point" },
    ],
  },
  {
    id: "c3",
    label: "Added yearly plans",
    time: "2:14 PM",
    returns: [
      { kind: "files", label: "checkout/form.tsx", detail: "+126 -58" },
      { kind: "files", label: "pricing/page.tsx", detail: "+84 -31" },
      { kind: "chat", label: "9 messages after this point" },
    ],
    stays: ["Email to Marta Oliveira, sent 2:31 PM", "Price change in the Stripe test account"],
  },
  { id: "c2", label: "Read the current plans", time: "2:03 PM", returns: [{ kind: "files", label: "plans.ts", detail: "+22 -4" }] },
  { id: "c1", label: "Started the run", time: "Yesterday", expired: true },
]

export default function CheckpointTimelineRestore() {
  const [current, setCurrent] = React.useState("c5")
  const [points, setPoints] = React.useState(POINTS)
  const [restoring, setRestoring] = React.useState<string>()
  const [restored, setRestored] = React.useState<CheckpointTimelineProps["restored"]>()
  return (
    <CheckpointTimeline
      className="max-w-[480px]"
      checkpoints={points}
      currentId={current}
      restoringId={restoring}
      restored={restored}
      defaultOpenId="c3"
      onRestore={(id, scope) => {
        setRestoring(id)
        setTimeout(() => {
          const at = POINTS.findIndex((point) => point.id === id)
          setPoints(POINTS.map((point, index) => ({ ...point, abandoned: index < at })))
          setCurrent(id)
          setRestoring(undefined)
          setRestored({ label: POINTS[at].label, scope })
        }, 1100)
      }}
      onUndoRestore={() => {
        setPoints(POINTS)
        setCurrent("c5")
        setRestored(undefined)
      }}
    />
  )
}
