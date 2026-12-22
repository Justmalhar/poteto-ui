"use client"

import * as React from "react"
import { Message } from "@/components/ai/message"
import { RefusalNotice, type RefusalState } from "@/components/ai/refusal-notice"

const PARTIAL: RefusalState = {
  type: "partial",
  answered: ["How the two drugs work", "Signs that you need help"],
  left: ["A dose for your weight"],
}

const INSTEAD = [{ id: "questions", label: "Write down what to ask a pharmacist", detail: "Uses what you told me so far" }]

export default function RefusalNoticePartial() {
  const [state, setState] = React.useState(PARTIAL)
  const [asked, setAsked] = React.useState("")
  React.useEffect(() => {
    if (state.type !== "appealed") return
    const timer = setTimeout(() => setState({ type: "declined", by: "The review team", note: "The limit is right here. A pharmacist can give you a safe dose." }), 3200)
    return () => clearTimeout(timer)
  }, [state])
  return (
    <div className="flex w-full max-w-[460px] flex-col gap-4">
      <RefusalNotice
        state={state}
        limit={{ by: "assistant", rule: "It gives no doses for prescription drugs." }}
        reason="A wrong dose could hurt you, and it cannot see your medical history."
        alternatives={INSTEAD}
        onChoose={(id) => setAsked(INSTEAD.find((item) => item.id === id)?.label ?? "")}
        onAppeal={() => setState({ type: "appealed", to: "the review team" })}
      />
      {asked && <Message role="user">{asked}</Message>}
    </div>
  )
}
