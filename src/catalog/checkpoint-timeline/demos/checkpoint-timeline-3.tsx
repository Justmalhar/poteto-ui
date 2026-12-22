"use client"

import { CheckpointTimeline, type Checkpoint } from "@/components/ai/checkpoint-timeline"

const POINTS: Checkpoint[] = [
  { id: "4", label: "Translated the last chapter", time: "4:12 PM" },
  { id: "3", label: "Fixed the names of the three sisters in every chapter", time: "3:50 PM", returns: [{ kind: "files", label: "chapter-12.md", detail: "+210 -0" }] },
  { id: "2", label: "Translated chapters 6 to 11", time: "2:35 PM" },
  { id: "1", label: "Translated chapters 1 to 5", time: "Monday", expired: true },
]

export default function CheckpointTimelineRestoring() {
  return (
    <div className="flex w-full max-w-[300px] flex-col gap-3">
      <CheckpointTimeline checkpoints={POINTS} currentId="4" restoringId="2" onRestore={() => {}} />
    </div>
  )
}
