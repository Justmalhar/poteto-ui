"use client"

import { DiagramAnswer } from "@/components/generative/diagram-answer"
import { deployRun } from "@/components/generative/diagram-answer-data"

export default function DiagramAnswerRun() {
  return (
    <div className="w-full max-w-md rounded-xl bg-card p-3 @md:p-5">
      <DiagramAnswer data={deployRun} />
    </div>
  )
}
