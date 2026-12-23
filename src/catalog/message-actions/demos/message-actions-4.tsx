"use client"

import * as React from "react"
import { Message } from "@/components/ai/message"
import { MessageActions } from "@/components/ai/message-actions"
import { RegenerateMenu } from "@/components/ai/regenerate-menu"

const MODELS = [
  { id: "swift", name: "Alder Swift" },
  { id: "core", name: "Alder Core" },
  { id: "deep", name: "Alder Deep" },
]

const REPLIES: Record<string, string> = {
  swift: "Take the 7:42. It is direct and gets in at 9:10.",
  core: "Take the 7:42. It is direct and gets in at 9:10, which leaves 50 minutes before your meeting. The 8:05 is cheaper, but you change once.",
  deep: "Take the 7:42. It is direct, gets in at 9:10 and ran on time on 18 of the last 20 weekdays. The 8:05 saves 6 euros, but its change is only 7 minutes, so one delay would cost you the meeting.",
}

export default function MessageActionsRegenerate() {
  const [model, setModel] = React.useState("swift")
  return (
    <div className="flex w-full max-w-lg flex-col gap-6 rounded-xl bg-card p-5">
      <Message role="user">Which train should I take for a 10 am meeting in Lyon?</Message>
      <Message
        role="assistant"
        footer={
          <MessageActions content={REPLIES[model]} reveal="always" className="-ml-1.5">
            <RegenerateMenu models={MODELS} current={model} onRegenerate={setModel} />
            <span className="ml-1.5">{MODELS.find((item) => item.id === model)?.name}</span>
          </MessageActions>
        }
      >
        {REPLIES[model]}
      </Message>
    </div>
  )
}
