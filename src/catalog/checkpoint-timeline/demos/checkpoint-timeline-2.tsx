"use client"

import { CheckpointTimeline, type Checkpoint } from "@/components/ai/checkpoint-timeline"

const POINTS: Checkpoint[] = [
  { id: "n2", label: "Itinerary by train instead", time: "11:20 AM" },
  { id: "a2", label: "Booked draft flights", time: "11:02 AM", abandoned: true, returns: [{ kind: "files", label: "itinerary.md", detail: "+40 -12" }] },
  { id: "a1", label: "Compared 6 flights", time: "10:55 AM", abandoned: true, returns: [{ kind: "chat", label: "3 messages after this point" }] },
  { id: "n1", label: "Picked Lyon over Turin", time: "10:48 AM", returns: [{ kind: "files", label: "itinerary.md", detail: "+28 -6" }, { kind: "chat", label: "7 messages after this point" }] },
  { id: "n0", label: "Read the travel policy", time: "10:40 AM", returns: [{ kind: "chat", label: "12 messages after this point" }] },
]

export default function CheckpointTimelineAttempts() {
  return (
    <CheckpointTimeline
      className="max-w-[420px]"
      checkpoints={POINTS}
      currentId="n2"
      defaultOpenId="a1"
      onRestore={() => {}}
    />
  )
}
