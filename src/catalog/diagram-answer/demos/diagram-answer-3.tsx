"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { AnswerCardAction } from "@/components/generative/answer-card"
import { DiagramAnswer } from "@/components/generative/diagram-answer"
import { triageFlow } from "@/components/generative/diagram-answer-data"

const total = triageFlow.nodes.length

export default function DiagramAnswerDrawing() {
  const [count, setCount] = React.useState(3)

  React.useEffect(() => {
    if (count >= total) return
    const timer = setTimeout(() => setCount(count + 1), 900)
    return () => clearTimeout(timer)
  }, [count])

  const data = { ...triageFlow, nodes: triageFlow.nodes.slice(0, count) }
  return (
    <div className="w-full max-w-2xl rounded-xl bg-card p-3 @md:p-5">
      <DiagramAnswer
        data={data}
        streaming={count < total}
        actions={
          <AnswerCardAction onClick={() => setCount(1)}>
            <RotateCcwIcon data-icon="inline-start" aria-hidden />
            Draw again
          </AnswerCardAction>
        }
      />
    </div>
  )
}
