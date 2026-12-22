"use client"

import { DiagramAnswer } from "@/components/generative/diagram-answer"
import { refundFlow } from "@/components/generative/diagram-answer-data"

export default function DiagramAnswerFlow() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <p className="text-prose font-normal text-foreground">Here is the refund process from the handbook. Pick a step to read more about it.</p>
      <DiagramAnswer data={refundFlow} />
    </div>
  )
}
