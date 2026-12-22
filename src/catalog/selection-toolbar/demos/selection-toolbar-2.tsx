"use client"

import * as React from "react"
import { Message } from "@/components/ai/message"
import { SelectionSource, SelectionToolbar, type SelectionAnswer } from "@/components/ai/selection-toolbar"

export default function SelectionToolbarFailure() {
  const [answer, setAnswer] = React.useState<SelectionAnswer>()
  const tries = React.useRef(0)
  return (
    <SelectionToolbar
      className="flex w-full max-w-[560px] flex-col gap-6 rounded-xl bg-card p-5"
      onAsk={() => {
        setAnswer({ status: "thinking" })
        const failed = tries.current++ === 0
        setTimeout(() => setAnswer(failed ? { status: "failed", text: "The model is busy. Your words are still selected." } : { status: "done", text: "It means the two studies measured different things, so their numbers cannot be compared directly." }), 900)
      }}
      answer={answer}
    >
      <SelectionSource source="sleep-1">
        <Message role="assistant" animate={false}>
          Both studies found shorter sleep after late screen use. The first counted minutes in bed, the second used wrist sensors.
        </Message>
      </SelectionSource>
      <SelectionSource source="sleep-2">
        <Message role="assistant" animate={false}>
          The effect was 24 minutes in the first and 9 in the second. Drag across both replies to select from each, or focus one and use the arrow keys.
        </Message>
      </SelectionSource>
    </SelectionToolbar>
  )
}
