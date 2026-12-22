"use client"

import { DiagramAnswer } from "@/components/generative/diagram-answer"
import { refundFlow } from "@/components/generative/diagram-answer-data"

export default function DiagramAnswerList() {
  return (
    <div className="w-full max-w-sm rounded-xl bg-card p-3">
      <DiagramAnswer data={refundFlow} defaultView="list" />
    </div>
  )
}
